export interface Kid {
  id: string;
  name: string;
  avatar: string;
  points: number;
  color: string;
}

export interface Family {
  parentUid: string;
  parentName: string;
  kids: Kid[];
  pin?: string;
}

export type ChoreStatus = 'todo' | 'pending' | 'done';

export interface Chore {
  id?: string;
  familyId: string;
  title: string;
  points: number;
  assignedTo: string; // kid id
  status: ChoreStatus;
  icon: string;
  createdAt: number;
}

export interface Reward {
  id?: string;
  familyId: string;
  title: string;
  cost: number;
  icon: string;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string;
    email?: string | null;
    emailVerified?: boolean;
    isAnonymous?: boolean;
    tenantId?: string | null;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}
