import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Copy, Check, Loader2, PenLine } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const TONES = [
  { id: 'inspire', label: '✨ Inšpiratívny' },
  { id: 'info', label: '📢 Informatívny' },
  { id: 'question', label: '❓ Otázka' },
  { id: 'story', label: '📖 Príbeh' },
];

export default function AIPostComposer({ isOpen, onClose }) {
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('inspire');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setResult('');
    try {
      const toneMap = {
        inspire: 'inšpiratívny a motivujúci',
        info: 'informatívny a faktický',
        question: 'formulovaný ako zaujímavá otázka pre komunitu',
        story: 'ako osobný príbeh alebo skúsenosť',
      };
      const text = await base44.integrations.Core.InvokeLLM({
        prompt: `Napíš príspevok pre sociálnu sieť Rómskej komunity UP Roma Connect. 
Téma: "${topic}"
Tón: ${toneMap[tone]}
Jazyk: slovenčina alebo rómčina (podľa témy)
Dĺžka: 2-4 vety, stručné a pútavé.
Bez hashtagov. Len samotný text príspevku.`,
      });
      setResult(text);
    } catch {
      setResult('Generovanie zlyhalo. Skúste znova.');
    }
    setLoading(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClose = () => {
    setTopic('');
    setResult('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
        onClick={handleClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md bg-gray-950 border border-cyan-900/60 rounded-2xl p-5 shadow-2xl shadow-cyan-900/30 font-mono"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <PenLine size={16} className="text-cyan-400" />
              <span className="text-sm font-bold text-white uppercase tracking-wider">AI Composer</span>
            </div>
            <button onClick={handleClose} className="text-slate-500 hover:text-white transition-colors">
              <X size={18} />
            </button>
          </div>

          {/* Tone selector */}
          <div className="flex flex-wrap gap-2 mb-4">
            {TONES.map(t => (
              <button
                key={t.id}
                onClick={() => setTone(t.id)}
                className={`text-[11px] px-3 py-1.5 rounded-lg border transition-all ${
                  tone === t.id
                    ? 'bg-cyan-700 border-cyan-500 text-white'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-cyan-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Topic input */}
          <textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="O čom chceš písať? (napr. kultúrna akcia v Košiciach, rómska hudba...)"
            className="w-full bg-black border border-cyan-900 rounded-xl px-4 py-3 text-sm text-cyan-100 placeholder-slate-600 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 outline-none resize-none h-24"
          />

          {/* Generate button */}
          <motion.button
            onClick={generate}
            disabled={loading || !topic.trim()}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full mt-3 flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 disabled:cursor-not-allowed text-black font-bold py-2.5 rounded-xl text-sm transition-all"
          >
            {loading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Sparkles size={16} />
            )}
            {loading ? 'Generujem...' : 'Vygeneruj príspevok'}
          </motion.button>

          {/* Result */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 bg-slate-900 border border-cyan-900/40 rounded-xl p-4"
              >
                <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">{result}</p>
                <motion.button
                  onClick={handleCopy}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="mt-3 flex items-center gap-2 text-xs text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  {copied ? 'Skopírované!' : 'Kopírovať text'}
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}