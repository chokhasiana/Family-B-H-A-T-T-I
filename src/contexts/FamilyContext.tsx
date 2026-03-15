import React, { createContext, useContext, useEffect, useState } from 'react';
import { doc, onSnapshot, collection, query, where, setDoc, updateDoc, deleteDoc, getDocFromServer } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { useAuth } from './AuthContext';
import { Family, Chore, Reward, Kid, OperationType, FirestoreErrorInfo } from '../types';

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

interface FamilyContextType {
  family: Family | null;
  chores: Chore[];
  rewards: Reward[];
  loading: boolean;
  updateFamily: (data: Partial<Family>) => Promise<void>;
  addKid: (kid: Kid) => Promise<void>;
  updateKid: (kidId: string, data: Partial<Kid>) => Promise<void>;
  deleteKid: (kidId: string) => Promise<void>;
  addChore: (chore: Omit<Chore, 'id' | 'familyId' | 'createdAt'>) => Promise<void>;
  updateChore: (choreId: string, data: Partial<Chore>) => Promise<void>;
  deleteChore: (choreId: string) => Promise<void>;
  addReward: (reward: Omit<Reward, 'id' | 'familyId'>) => Promise<void>;
  updateReward: (rewardId: string, data: Partial<Reward>) => Promise<void>;
  deleteReward: (rewardId: string) => Promise<void>;
}

const FamilyContext = createContext<FamilyContextType | undefined>(undefined);

export const FamilyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [family, setFamily] = useState<Family | null>(null);
  const [chores, setChores] = useState<Chore[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setFamily(null);
      setChores([]);
      setRewards([]);
      setLoading(false);
      return;
    }

    // Test connection
    getDocFromServer(doc(db, 'families', user.uid)).catch(err => {
      if (err instanceof Error && err.message.includes('the client is offline')) {
        console.error("Please check your Firebase configuration.");
      }
    });

    const familyRef = doc(db, 'families', user.uid);
    const unsubFamily = onSnapshot(familyRef, (docSnap) => {
      if (docSnap.exists()) {
        setFamily(docSnap.data() as Family);
      } else {
        // Create initial family document
        const initialFamily: Family = {
          parentUid: user.uid,
          parentName: user.displayName || 'Parent',
          kids: []
        };
        setDoc(familyRef, initialFamily).catch(e => handleFirestoreError(e, OperationType.CREATE, `families/${user.uid}`));
      }
      setLoading(false);
    }, (error) => handleFirestoreError(error, OperationType.GET, `families/${user.uid}`));

    const choresRef = collection(db, 'chores');
    const qChores = query(choresRef, where('familyId', '==', user.uid));
    const unsubChores = onSnapshot(qChores, (snapshot) => {
      const c = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Chore));
      setChores(c.sort((a, b) => b.createdAt - a.createdAt));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'chores'));

    const rewardsRef = collection(db, 'rewards');
    const qRewards = query(rewardsRef, where('familyId', '==', user.uid));
    const unsubRewards = onSnapshot(qRewards, (snapshot) => {
      const r = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Reward));
      setRewards(r);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'rewards'));

    return () => {
      unsubFamily();
      unsubChores();
      unsubRewards();
    };
  }, [user]);

  const updateFamily = async (data: Partial<Family>) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'families', user.uid), data);
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `families/${user.uid}`);
    }
  };

  const addKid = async (kid: Kid) => {
    if (!family || !user) return;
    if (family.kids.length >= 6) throw new Error("Maximum 6 kids allowed");
    const newKids = [...family.kids, kid];
    await updateFamily({ kids: newKids });
  };

  const updateKid = async (kidId: string, data: Partial<Kid>) => {
    if (!family) return;
    const newKids = family.kids.map(k => k.id === kidId ? { ...k, ...data } : k);
    await updateFamily({ kids: newKids });
  };

  const deleteKid = async (kidId: string) => {
    if (!family) return;
    const newKids = family.kids.filter(k => k.id !== kidId);
    await updateFamily({ kids: newKids });
  };

  const addChore = async (chore: Omit<Chore, 'id' | 'familyId' | 'createdAt'>) => {
    if (!user) return;
    try {
      const newChoreRef = doc(collection(db, 'chores'));
      await setDoc(newChoreRef, {
        ...chore,
        familyId: user.uid,
        createdAt: Date.now()
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, 'chores');
    }
  };

  const updateChore = async (choreId: string, data: Partial<Chore>) => {
    try {
      await updateDoc(doc(db, 'chores', choreId), data);
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `chores/${choreId}`);
    }
  };

  const deleteChore = async (choreId: string) => {
    try {
      await deleteDoc(doc(db, 'chores', choreId));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `chores/${choreId}`);
    }
  };

  const addReward = async (reward: Omit<Reward, 'id' | 'familyId'>) => {
    if (!user) return;
    try {
      const newRewardRef = doc(collection(db, 'rewards'));
      await setDoc(newRewardRef, {
        ...reward,
        familyId: user.uid
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, 'rewards');
    }
  };

  const updateReward = async (rewardId: string, data: Partial<Reward>) => {
    try {
      await updateDoc(doc(db, 'rewards', rewardId), data);
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `rewards/${rewardId}`);
    }
  };

  const deleteReward = async (rewardId: string) => {
    try {
      await deleteDoc(doc(db, 'rewards', rewardId));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `rewards/${rewardId}`);
    }
  };

  return (
    <FamilyContext.Provider value={{
      family, chores, rewards, loading,
      updateFamily, addKid, updateKid, deleteKid,
      addChore, updateChore, deleteChore,
      addReward, updateReward, deleteReward
    }}>
      {children}
    </FamilyContext.Provider>
  );
};

export const useFamily = () => {
  const context = useContext(FamilyContext);
  if (context === undefined) {
    throw new Error('useFamily must be used within a FamilyProvider');
  }
  return context;
};
