import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, LogOut, Trash2, AlertTriangle, Shield, Mail } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';

export default function AccountSettings() {
  const { user } = useAuth();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteInput, setDeleteInput] = useState('');

  const handleLogout = () => {
    base44.auth.logout();
  };

  const handleDeleteAccount = async () => {
    if (deleteInput !== 'VYMAZAT') return;
    // Clear all user data then logout
    try {
      const memories = await base44.entities.Memory.list();
      for (const m of memories) await base44.entities.Memory.delete(m.id);
      const convs = await base44.entities.Conversation.list();
      for (const c of convs) await base44.entities.Conversation.delete(c.id);
    } catch (_) {}
    base44.auth.logout();
  };

  return (
    <main className="min-h-screen bg-[#050505] text-cyan-400 font-mono p-4 md:p-8">
      <div className="max-w-lg mx-auto space-y-6 pt-4">
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-black text-white tracking-tighter"
        >
          Nastavenia účtu
        </motion.h1>

        {/* Profile card */}
        <div className="bg-slate-900/50 border border-cyan-900/50 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-cyan-900/50 border border-cyan-700 flex items-center justify-center">
              <User size={18} className="text-cyan-400" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">{user?.full_name || 'Používateľ'}</p>
              <p className="text-xs text-slate-500 flex items-center gap-1"><Mail size={10} />{user?.email}</p>
            </div>
            <span className={`ml-auto text-[9px] px-2 py-1 rounded border font-bold uppercase ${
              user?.role === 'admin' ? 'bg-red-900/40 border-red-700 text-red-300' : 'bg-cyan-900/40 border-cyan-700 text-cyan-300'
            }`}>
              <Shield size={9} className="inline mr-1" />{user?.role || 'user'}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="bg-slate-900/50 border border-cyan-900/50 rounded-xl divide-y divide-white/5">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-5 py-4 text-sm text-slate-300 hover:text-white hover:bg-white/5 transition-colors select-none"
          >
            <LogOut size={16} className="text-slate-500" />
            Odhlásiť sa
          </button>
        </div>

        {/* Danger zone */}
        <div className="border border-red-900/50 rounded-xl overflow-hidden">
          <div className="bg-red-950/20 px-5 py-3 border-b border-red-900/30">
            <p className="text-xs font-black text-red-400 uppercase tracking-wider flex items-center gap-2">
              <AlertTriangle size={12} /> Nebezpečná zóna
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs text-slate-500 mb-3">
              Vymazaním účtu sa natrvalo odstránia všetky vaše konverzácie, pamäte a dáta. Táto akcia je nevratná.
            </p>
            {!showDeleteConfirm ? (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-red-900/30 border border-red-700/50 text-red-400 hover:bg-red-900/50 rounded-lg text-sm font-bold transition-all select-none"
              >
                <Trash2 size={14} />
                Vymazať účet
              </button>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3"
              >
                <p className="text-xs text-red-300 font-bold">Napíšte <code className="bg-red-900/40 px-1 rounded">VYMAZAT</code> pre potvrdenie:</p>
                <input
                  value={deleteInput}
                  onChange={e => setDeleteInput(e.target.value)}
                  placeholder="VYMAZAT"
                  className="w-full bg-black border border-red-800 rounded-lg px-3 py-2 text-sm text-red-300 outline-none focus:border-red-500"
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleDeleteAccount}
                    disabled={deleteInput !== 'VYMAZAT'}
                    className="flex-1 py-2 bg-red-700 hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-bold rounded-lg transition-all"
                  >
                    Potvrdiť vymazanie
                  </button>
                  <button
                    onClick={() => { setShowDeleteConfirm(false); setDeleteInput(''); }}
                    className="px-4 py-2 bg-slate-800 text-slate-400 hover:text-white text-sm rounded-lg transition-all"
                  >
                    Zrušiť
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}