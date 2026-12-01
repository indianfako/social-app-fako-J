import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Loader2, Sparkles } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const MOODS = [
  { emoji: '🔥', label: 'V pohode', color: 'text-orange-400' },
  { emoji: '⚡', label: 'Sústredený', color: 'text-cyan-400' },
  { emoji: '😴', label: 'Unavený', color: 'text-blue-300' },
  { emoji: '🎯', label: 'Motivovaný', color: 'text-green-400' },
  { emoji: '🌀', label: 'Kreatívny', color: 'text-purple-400' },
  { emoji: '⚠️', label: 'Stresovaný', color: 'text-red-400' },
];

export default function AIMoodTracker() {
  const [selected, setSelected] = useState(null);
  const [tip, setTip] = useState('');
  const [loading, setLoading] = useState(false);

  const getTip = async (mood) => {
    setSelected(mood);
    setTip('');
    setLoading(true);
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Používateľ sa cíti: "${mood.label}" (${mood.emoji}). 
Napíš JEDNU krátku radu (max 2 vety) ako maximalizovať produktivitu alebo pohodu v tomto stave. 
Buď konkrétny, praktický, bez floskúl. Jazyk: slovenčina.`,
      });
      setTip(res);
    } catch {
      setTip('Drž sa! Každý stav má svoje riešenie.');
    }
    setLoading(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-slate-900/50 backdrop-blur-sm border border-purple-900/40 rounded-xl p-4"
    >
      <div className="flex items-center gap-2 mb-3">
        <Heart size={13} className="text-pink-400" />
        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">AI Mood Radar</span>
      </div>

      <p className="text-[10px] text-slate-400 mb-3">Ako sa cítiš? Dostanem tip na mieru.</p>

      <div className="grid grid-cols-3 gap-1.5">
        {MOODS.map(mood => (
          <motion.button
            key={mood.label}
            onClick={() => getTip(mood)}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            className={`flex flex-col items-center gap-0.5 py-2 px-1 rounded-lg border transition-all text-center ${
              selected?.label === mood.label
                ? 'bg-purple-900/40 border-purple-600'
                : 'bg-black/30 border-slate-800 hover:border-slate-600'
            }`}
          >
            <span className="text-base leading-none">{mood.emoji}</span>
            <span className="text-[8px] text-slate-400 leading-tight">{mood.label}</span>
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {(loading || tip) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 pt-3 border-t border-purple-900/30"
          >
            {loading ? (
              <div className="flex items-center gap-2 text-[10px] text-slate-500">
                <Loader2 size={10} className="animate-spin text-purple-400" />
                <span>AI analyzuje...</span>
              </div>
            ) : (
              <div className="flex gap-2">
                <Sparkles size={10} className="text-purple-400 flex-shrink-0 mt-0.5" />
                <p className="text-[10px] text-slate-300 leading-relaxed">{tip}</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}