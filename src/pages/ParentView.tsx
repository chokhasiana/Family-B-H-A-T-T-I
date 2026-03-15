import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFamily } from '../contexts/FamilyContext';
import { ArrowLeft, Plus, CheckCircle, XCircle, Trash2, Edit2, Settings } from 'lucide-react';
import { motion } from 'motion/react';
import { Kid, Chore, Reward } from '../types';

export default function ParentView() {
  const { family, chores, rewards, addKid, updateKid, deleteKid, addChore, updateChore, deleteChore, addReward, updateReward, deleteReward, updateFamily } = useFamily();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'kids' | 'chores' | 'rewards'>('kids');

  // Modals state
  const [showKidModal, setShowKidModal] = useState(false);
  const [editingKid, setEditingKid] = useState<Kid | null>(null);
  const [kidForm, setKidForm] = useState({ name: '', avatar: '👦', color: '#3B82F6' });

  const [showChoreModal, setShowChoreModal] = useState(false);
  const [editingChore, setEditingChore] = useState<Chore | null>(null);
  const [choreForm, setChoreForm] = useState({ title: '', points: 10, assignedTo: '', icon: '🧹' });

  const [showRewardModal, setShowRewardModal] = useState(false);
  const [editingReward, setEditingReward] = useState<Reward | null>(null);
  const [rewardForm, setRewardForm] = useState({ title: '', cost: 50, icon: '🎁' });

  const [pinForm, setPinForm] = useState(family?.pin || '');

  const handleSaveKid = async () => {
    if (editingKid) {
      await updateKid(editingKid.id, kidForm);
    } else {
      await addKid({ id: Date.now().toString(), ...kidForm, points: 0 });
    }
    setShowKidModal(false);
    setEditingKid(null);
    setKidForm({ name: '', avatar: '👦', color: '#3B82F6' });
  };

  const handleSaveChore = async () => {
    if (editingChore && editingChore.id) {
      await updateChore(editingChore.id, choreForm);
    } else {
      await addChore({ ...choreForm, status: 'todo' });
    }
    setShowChoreModal(false);
    setEditingChore(null);
    setChoreForm({ title: '', points: 10, assignedTo: '', icon: '🧹' });
  };

  const handleSaveReward = async () => {
    if (editingReward && editingReward.id) {
      await updateReward(editingReward.id, rewardForm);
    } else {
      await addReward(rewardForm);
    }
    setShowRewardModal(false);
    setEditingReward(null);
    setRewardForm({ title: '', cost: 50, icon: '🎁' });
  };

  const handleApproveChore = async (chore: Chore) => {
    if (!chore.id || !chore.assignedTo) return;
    
    // Add points to kid
    const kid = family?.kids.find(k => k.id === chore.assignedTo);
    if (kid) {
      await updateKid(kid.id, { points: kid.points + chore.points });
    }
    
    // Mark chore as done
    await updateChore(chore.id, { status: 'done' });
  };

  const handleRejectChore = async (choreId: string) => {
    await updateChore(choreId, { status: 'todo' });
  };

  const pendingChores = chores.filter(c => c.status === 'pending');

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 bg-white p-4 rounded-2xl shadow-sm">
          <button onClick={() => navigate('/')} className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 font-medium">
            <ArrowLeft className="w-5 h-5" /> Back to Dashboard
          </button>
          <h1 className="text-2xl font-bold text-gray-800">Parent Dashboard</h1>
          <div className="flex items-center gap-2">
            <input 
              type="password" 
              placeholder="Set PIN" 
              value={pinForm}
              onChange={(e) => setPinForm(e.target.value)}
              className="w-24 px-3 py-1.5 border rounded-lg text-sm"
              maxLength={4}
            />
            <button 
              onClick={() => updateFamily({ pin: pinForm })}
              className="bg-gray-800 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-700"
            >
              Save PIN
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 overflow-x-auto pb-2">
          {['kids', 'chores', 'rewards'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-6 py-3 rounded-xl font-bold capitalize transition-all ${
                activeTab === tab 
                  ? 'bg-indigo-600 text-white shadow-md transform scale-105' 
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              {tab}
              {tab === 'chores' && pendingChores.length > 0 && (
                <span className="ml-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                  {pendingChores.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="bg-white rounded-3xl shadow-xl p-6 md:p-8 min-h-[500px]">
          
          {/* KIDS TAB */}
          {activeTab === 'kids' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Manage Kids</h2>
                {(family?.kids.length || 0) < 6 && (
                  <button 
                    onClick={() => setShowKidModal(true)}
                    className="bg-indigo-100 text-indigo-700 hover:bg-indigo-200 px-4 py-2 rounded-xl font-bold flex items-center gap-2"
                  >
                    <Plus className="w-5 h-5" /> Add Kid
                  </button>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {family?.kids.map(kid => (
                  <div key={kid.id} className="border-2 rounded-2xl p-6 flex items-center justify-between" style={{ borderColor: kid.color }}>
                    <div className="flex items-center gap-4">
                      <div className="text-4xl bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center shadow-inner">
                        {kid.avatar}
                      </div>
                      <div>
                        <h3 className="font-bold text-xl text-gray-800">{kid.name}</h3>
                        <p className="text-yellow-600 font-bold flex items-center gap-1">
                          {kid.points} <span className="text-sm">⭐</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button onClick={() => { setEditingKid(kid); setKidForm(kid); setShowKidModal(true); }} className="p-2 text-gray-400 hover:text-blue-500 bg-gray-50 rounded-lg">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => deleteKid(kid.id)} className="p-2 text-gray-400 hover:text-red-500 bg-gray-50 rounded-lg">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CHORES TAB */}
          {activeTab === 'chores' && (
            <div>
              {pendingChores.length > 0 && (
                <div className="mb-10">
                  <h2 className="text-2xl font-bold text-orange-600 mb-4 flex items-center gap-2">
                    Pending Approval <span className="bg-orange-100 text-orange-800 text-sm px-3 py-1 rounded-full">{pendingChores.length}</span>
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {pendingChores.map(chore => {
                      const kid = family?.kids.find(k => k.id === chore.assignedTo);
                      return (
                        <div key={chore.id} className="bg-orange-50 border border-orange-200 rounded-2xl p-4 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="text-3xl">{chore.icon}</div>
                            <div>
                              <h3 className="font-bold text-gray-800">{chore.title}</h3>
                              <p className="text-sm text-gray-600">
                                {kid?.name} • <span className="text-yellow-600 font-bold">{chore.points} ⭐</span>
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => handleApproveChore(chore)} className="p-2 bg-green-100 text-green-600 hover:bg-green-200 rounded-xl">
                              <CheckCircle className="w-6 h-6" />
                            </button>
                            <button onClick={() => chore.id && handleRejectChore(chore.id)} className="p-2 bg-red-100 text-red-600 hover:bg-red-200 rounded-xl">
                              <XCircle className="w-6 h-6" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">All Chores</h2>
                <button 
                  onClick={() => setShowChoreModal(true)}
                  className="bg-indigo-100 text-indigo-700 hover:bg-indigo-200 px-4 py-2 rounded-xl font-bold flex items-center gap-2"
                >
                  <Plus className="w-5 h-5" /> Add Chore
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {chores.filter(c => c.status !== 'pending').map(chore => {
                  const kid = family?.kids.find(k => k.id === chore.assignedTo);
                  return (
                    <div key={chore.id} className={`border rounded-2xl p-4 flex items-center justify-between ${chore.status === 'done' ? 'bg-gray-50 opacity-60' : 'bg-white'}`}>
                      <div className="flex items-center gap-4">
                        <div className="text-3xl bg-gray-100 w-12 h-12 rounded-xl flex items-center justify-center">{chore.icon}</div>
                        <div>
                          <h3 className={`font-bold ${chore.status === 'done' ? 'line-through text-gray-500' : 'text-gray-800'}`}>{chore.title}</h3>
                          <p className="text-sm text-gray-500">
                            {kid?.name || 'Anyone'} • <span className="text-yellow-600 font-bold">{chore.points} ⭐</span>
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button onClick={() => { setEditingChore(chore); setChoreForm(chore as any); setShowChoreModal(true); }} className="p-1.5 text-gray-400 hover:text-blue-500 bg-gray-50 rounded-lg">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => chore.id && deleteChore(chore.id)} className="p-1.5 text-gray-400 hover:text-red-500 bg-gray-50 rounded-lg">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* REWARDS TAB */}
          {activeTab === 'rewards' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Manage Rewards</h2>
                <button 
                  onClick={() => setShowRewardModal(true)}
                  className="bg-indigo-100 text-indigo-700 hover:bg-indigo-200 px-4 py-2 rounded-xl font-bold flex items-center gap-2"
                >
                  <Plus className="w-5 h-5" /> Add Reward
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {rewards.map(reward => (
                  <div key={reward.id} className="border-2 border-purple-100 bg-purple-50 rounded-2xl p-6 text-center relative group">
                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => { setEditingReward(reward); setRewardForm(reward as any); setShowRewardModal(true); }} className="p-1.5 text-gray-500 hover:text-blue-500 bg-white rounded-md shadow-sm">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => reward.id && deleteReward(reward.id)} className="p-1.5 text-gray-500 hover:text-red-500 bg-white rounded-md shadow-sm">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="text-5xl mb-4">{reward.icon}</div>
                    <h3 className="font-bold text-lg text-gray-800 mb-2">{reward.title}</h3>
                    <div className="inline-flex items-center gap-1 bg-white px-3 py-1 rounded-full shadow-sm text-purple-700 font-bold">
                      {reward.cost} ⭐
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Modals */}
      {/* Kid Modal */}
      {showKidModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
            <h2 className="text-2xl font-bold mb-6">{editingKid ? 'Edit Kid' : 'Add Kid'}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Name</label>
                <input type="text" value={kidForm.name} onChange={e => setKidForm({...kidForm, name: e.target.value})} className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Kid's Name" />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold text-gray-700 mb-1">Avatar (Emoji)</label>
                  <input type="text" value={kidForm.avatar} onChange={e => setKidForm({...kidForm, avatar: e.target.value})} className="w-full p-3 border rounded-xl text-2xl text-center focus:ring-2 focus:ring-indigo-500 outline-none" maxLength={2} />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-bold text-gray-700 mb-1">Theme Color</label>
                  <input type="color" value={kidForm.color} onChange={e => setKidForm({...kidForm, color: e.target.value})} className="w-full h-[56px] p-1 border rounded-xl cursor-pointer" />
                </div>
              </div>
            </div>
            <div className="flex gap-4 mt-8">
              <button onClick={() => { setShowKidModal(false); setEditingKid(null); }} className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl">Cancel</button>
              <button onClick={handleSaveKid} className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl">Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Chore Modal */}
      {showChoreModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
            <h2 className="text-2xl font-bold mb-6">{editingChore ? 'Edit Chore' : 'Add Chore'}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Title</label>
                <input type="text" value={choreForm.title} onChange={e => setChoreForm({...choreForm, title: e.target.value})} className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="e.g. Clean Room" />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold text-gray-700 mb-1">Points ⭐</label>
                  <input type="number" value={choreForm.points} onChange={e => setChoreForm({...choreForm, points: parseInt(e.target.value) || 0})} className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-bold text-gray-700 mb-1">Icon (Emoji)</label>
                  <input type="text" value={choreForm.icon} onChange={e => setChoreForm({...choreForm, icon: e.target.value})} className="w-full p-3 border rounded-xl text-2xl text-center focus:ring-2 focus:ring-indigo-500 outline-none" maxLength={2} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Assign To</label>
                <select value={choreForm.assignedTo} onChange={e => setChoreForm({...choreForm, assignedTo: e.target.value})} className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                  <option value="">Anyone (Open Chore)</option>
                  {family?.kids.map(k => (
                    <option key={k.id} value={k.id}>{k.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-4 mt-8">
              <button onClick={() => { setShowChoreModal(false); setEditingChore(null); }} className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl">Cancel</button>
              <button onClick={handleSaveChore} className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl">Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Reward Modal */}
      {showRewardModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
            <h2 className="text-2xl font-bold mb-6">{editingReward ? 'Edit Reward' : 'Add Reward'}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Title</label>
                <input type="text" value={rewardForm.title} onChange={e => setRewardForm({...rewardForm, title: e.target.value})} className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="e.g. Extra Screen Time" />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold text-gray-700 mb-1">Cost ⭐</label>
                  <input type="number" value={rewardForm.cost} onChange={e => setRewardForm({...rewardForm, cost: parseInt(e.target.value) || 0})} className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-bold text-gray-700 mb-1">Icon (Emoji)</label>
                  <input type="text" value={rewardForm.icon} onChange={e => setRewardForm({...rewardForm, icon: e.target.value})} className="w-full p-3 border rounded-xl text-2xl text-center focus:ring-2 focus:ring-indigo-500 outline-none" maxLength={2} />
                </div>
              </div>
            </div>
            <div className="flex gap-4 mt-8">
              <button onClick={() => { setShowRewardModal(false); setEditingReward(null); }} className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl">Cancel</button>
              <button onClick={handleSaveReward} className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl">Save</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
