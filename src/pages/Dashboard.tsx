import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFamily } from '../contexts/FamilyContext';
import { useAuth } from '../contexts/AuthContext';
import { Settings, LogOut, Plus, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

export default function Dashboard() {
  const { family, loading } = useFamily();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-blue-50">Loading...</div>;

  const handleParentClick = () => {
    if (family?.pin) {
      setShowPinModal(true);
    } else {
      navigate('/parent');
    }
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === family?.pin) {
      setShowPinModal(false);
      navigate('/parent');
    } else {
      setPinError('Incorrect PIN');
      setPinInput('');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-cyan-100 to-teal-100 p-6 flex flex-col items-center">
      <div className="w-full max-w-5xl flex justify-between items-center mb-12 bg-white/50 backdrop-blur-md p-4 rounded-3xl shadow-sm">
        <h1 className="text-3xl font-extrabold text-teal-800 tracking-tight">
          {family?.parentName}'s Family
        </h1>
        <button
          onClick={logout}
          className="flex items-center gap-2 text-gray-600 hover:text-red-500 font-medium transition-colors bg-white px-4 py-2 rounded-full shadow-sm"
        >
          <LogOut className="w-5 h-5" />
          Log Out
        </button>
      </div>

      <div className="w-full max-w-5xl grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
        {/* Parent Card */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleParentClick}
          className="bg-white rounded-[2rem] p-8 shadow-xl flex flex-col items-center justify-center gap-4 relative overflow-hidden group border-4 border-transparent hover:border-teal-400 transition-colors"
        >
          <div className="absolute top-4 right-4 text-teal-200 group-hover:text-teal-400 transition-colors">
            <Settings className="w-6 h-6" />
          </div>
          <div className="w-24 h-24 bg-teal-100 rounded-full flex items-center justify-center text-4xl shadow-inner">
            🧑‍💼
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Parent</h2>
          <p className="text-teal-600 font-medium">Manage Family</p>
        </motion.button>

        {/* Kids Cards */}
        {family?.kids.map((kid) => (
          <motion.button
            key={kid.id}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate(`/kid/${kid.id}`)}
            className="bg-white rounded-[2rem] p-8 shadow-xl flex flex-col items-center justify-center gap-4 border-4 border-transparent transition-colors"
            style={{ borderColor: kid.color }}
          >
            <div 
              className="w-24 h-24 rounded-full flex items-center justify-center text-5xl shadow-inner"
              style={{ backgroundColor: `${kid.color}20` }}
            >
              {kid.avatar}
            </div>
            <h2 className="text-2xl font-bold text-gray-800">{kid.name}</h2>
            <div className="flex items-center gap-2 bg-yellow-100 px-4 py-1.5 rounded-full">
              <span className="text-yellow-600 font-bold">{kid.points}</span>
              <span className="text-xl">⭐</span>
            </div>
          </motion.button>
        ))}

        {/* Add Kid Card (if < 6 kids) */}
        {(family?.kids.length || 0) < 6 && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleParentClick}
            className="bg-white/50 border-4 border-dashed border-teal-300 rounded-[2rem] p-8 flex flex-col items-center justify-center gap-4 hover:bg-white transition-colors text-teal-600"
          >
            <div className="w-20 h-20 bg-teal-100 rounded-full flex items-center justify-center">
              <Plus className="w-10 h-10" />
            </div>
            <h2 className="text-xl font-bold">Add Kid</h2>
          </motion.button>
        )}
      </div>

      {/* PIN Modal */}
      {showPinModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl"
          >
            <div className="flex items-center gap-3 mb-6 text-teal-600">
              <ShieldCheck className="w-8 h-8" />
              <h2 className="text-2xl font-bold text-gray-800">Parent PIN</h2>
            </div>
            <form onSubmit={handlePinSubmit}>
              <input
                type="password"
                pattern="[0-9]*"
                inputMode="numeric"
                maxLength={4}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="w-full text-center text-4xl tracking-widest p-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:border-teal-500 focus:ring-0 mb-4 font-mono"
                placeholder="••••"
                autoFocus
              />
              {pinError && <p className="text-red-500 text-sm text-center mb-4 font-medium">{pinError}</p>}
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => { setShowPinModal(false); setPinInput(''); setPinError(''); }}
                  className="flex-1 py-3 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 px-4 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-xl transition-colors"
                >
                  Enter
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
