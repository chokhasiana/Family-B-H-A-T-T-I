import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useFamily } from '../contexts/FamilyContext';
import { ArrowLeft, CheckCircle, Gift, Star, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Chore, Reward } from '../types';

export default function ChildView() {
  const { kidId } = useParams<{ kidId: string }>();
  const { family, chores, rewards, updateChore, updateKid } = useFamily();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'chores' | 'rewards'>('chores');

  const kid = family?.kids.find(k => k.id === kidId);

  if (!kid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Kid not found</h2>
          <button onClick={() => navigate('/')} className="text-indigo-600 font-bold hover:underline">Go back home</button>
        </div>
      </div>
    );
  }

  const myChores = chores.filter(c => c.assignedTo === kid.id || c.assignedTo === '');
  const todoChores = myChores.filter(c => c.status === 'todo');
  const pendingChores = myChores.filter(c => c.status === 'pending');

  const handleCompleteChore = async (chore: Chore) => {
    if (!chore.id) return;
    
    // Trigger confetti
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: [kid.color, '#FBBF24', '#ffffff']
    });

    // Mark as pending parent approval
    await updateChore(chore.id, { status: 'pending', assignedTo: kid.id });
  };

  const handleRedeemReward = async (reward: Reward) => {
    if (kid.points >= reward.cost) {
      // Deduct points
      await updateKid(kid.id, { points: kid.points - reward.cost });
      
      // Trigger big confetti
      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval: any = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti({
          ...defaults, particleCount,
          origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
        });
        confetti({
          ...defaults, particleCount,
          origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
        });
      }, 250);

      alert(`Yay! You redeemed ${reward.title}!`);
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: `${kid.color}10` }}>
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <button onClick={() => navigate('/')} className="p-2 rounded-full hover:bg-gray-100 transition-colors">
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <div className="flex items-center gap-3">
            <div className="text-3xl bg-gray-100 w-12 h-12 rounded-full flex items-center justify-center shadow-inner">
              {kid.avatar}
            </div>
            <h1 className="text-2xl font-extrabold text-gray-800">{kid.name}</h1>
          </div>
          <div className="flex items-center gap-2 bg-yellow-100 px-4 py-2 rounded-full shadow-sm border border-yellow-200">
            <span className="text-yellow-600 font-black text-xl">{kid.points}</span>
            <Star className="w-6 h-6 text-yellow-500 fill-yellow-500" />
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setActiveTab('chores')}
            className={`flex-1 py-4 rounded-3xl font-black text-xl flex items-center justify-center gap-2 transition-all ${
              activeTab === 'chores' 
                ? 'text-white shadow-lg transform scale-105' 
                : 'bg-white text-gray-500 hover:bg-gray-50'
            }`}
            style={{ backgroundColor: activeTab === 'chores' ? kid.color : undefined }}
          >
            <CheckCircle className="w-6 h-6" /> My Chores
          </button>
          <button
            onClick={() => setActiveTab('rewards')}
            className={`flex-1 py-4 rounded-3xl font-black text-xl flex items-center justify-center gap-2 transition-all ${
              activeTab === 'rewards' 
                ? 'text-white shadow-lg transform scale-105' 
                : 'bg-white text-gray-500 hover:bg-gray-50'
            }`}
            style={{ backgroundColor: activeTab === 'rewards' ? kid.color : undefined }}
          >
            <Gift className="w-6 h-6" /> Rewards
          </button>
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'chores' && (
            <motion.div
              key="chores"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {todoChores.length === 0 && pendingChores.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-3xl shadow-sm">
                  <div className="text-6xl mb-4">🎉</div>
                  <h2 className="text-3xl font-bold text-gray-800 mb-2">All done!</h2>
                  <p className="text-gray-500 text-lg">You have no chores left. Great job!</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* To Do */}
                  {todoChores.length > 0 && (
                    <div>
                      <h3 className="text-xl font-bold text-gray-700 mb-4 ml-2">To Do</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {todoChores.map(chore => (
                          <motion.div 
                            key={chore.id}
                            whileHover={{ scale: 1.02 }}
                            className="bg-white rounded-3xl p-6 shadow-md border-b-4 flex items-center justify-between"
                            style={{ borderBottomColor: kid.color }}
                          >
                            <div className="flex items-center gap-4">
                              <div className="text-5xl">{chore.icon}</div>
                              <div>
                                <h4 className="font-bold text-xl text-gray-800">{chore.title}</h4>
                                <div className="flex items-center gap-1 text-yellow-600 font-bold mt-1">
                                  <span>+{chore.points}</span>
                                  <Star className="w-4 h-4 fill-yellow-600" />
                                </div>
                              </div>
                            </div>
                            <button
                              onClick={() => handleCompleteChore(chore)}
                              className="w-14 h-14 rounded-full flex items-center justify-center text-white shadow-md hover:shadow-lg transition-all transform hover:scale-110"
                              style={{ backgroundColor: kid.color }}
                            >
                              <CheckCircle className="w-8 h-8" />
                            </button>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Pending */}
                  {pendingChores.length > 0 && (
                    <div className="mt-8">
                      <h3 className="text-xl font-bold text-gray-700 mb-4 ml-2">Waiting for Parent</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {pendingChores.map(chore => (
                          <div 
                            key={chore.id}
                            className="bg-gray-100 rounded-3xl p-6 border-2 border-dashed border-gray-300 flex items-center justify-between opacity-70"
                          >
                            <div className="flex items-center gap-4">
                              <div className="text-4xl grayscale">{chore.icon}</div>
                              <div>
                                <h4 className="font-bold text-lg text-gray-600 line-through">{chore.title}</h4>
                                <div className="flex items-center gap-1 text-gray-500 font-bold mt-1">
                                  <Clock className="w-4 h-4" /> Pending
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'rewards' && (
            <motion.div
              key="rewards"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {rewards.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-3xl shadow-sm">
                  <div className="text-6xl mb-4">🎁</div>
                  <h2 className="text-3xl font-bold text-gray-800 mb-2">No rewards yet</h2>
                  <p className="text-gray-500 text-lg">Ask your parent to add some fun rewards!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {rewards.map(reward => {
                    const canAfford = kid.points >= reward.cost;
                    return (
                      <motion.div 
                        key={reward.id}
                        whileHover={canAfford ? { scale: 1.05 } : {}}
                        className={`bg-white rounded-3xl p-6 shadow-md border-b-4 flex flex-col items-center text-center transition-all ${
                          canAfford ? '' : 'opacity-60 grayscale'
                        }`}
                        style={{ borderBottomColor: canAfford ? '#8B5CF6' : '#D1D5DB' }}
                      >
                        <div className="text-6xl mb-4">{reward.icon}</div>
                        <h4 className="font-bold text-xl text-gray-800 mb-4">{reward.title}</h4>
                        
                        <button
                          onClick={() => handleRedeemReward(reward)}
                          disabled={!canAfford}
                          className={`w-full py-3 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all ${
                            canAfford 
                              ? 'bg-purple-100 text-purple-700 hover:bg-purple-200' 
                              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          }`}
                        >
                          {canAfford ? 'Redeem for' : 'Need'} {reward.cost} <Star className={`w-5 h-5 ${canAfford ? 'fill-purple-700' : 'fill-gray-400'}`} />
                        </button>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
