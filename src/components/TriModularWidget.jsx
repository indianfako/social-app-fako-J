import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, Play, X } from 'lucide-react';

export default function TriModularWidget() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [data, setData] = useState(`TRANS_001;LAT_48.66_LONG_19.69;SYNC_OK
TRANS_002;LAT_48.14_LONG_17.10;SYNC_WARN
TRANS_003;LAT_49.22_LONG_18.73;SYNC_OK`);
  const [delimiter, setDelimiter] = useState(';');
  const [parsedRows, setParsedRows] = useState([]);

  React.useEffect(() => {
    if (!data.trim()) {
      setParsedRows([]);
      return;
    }
    const lines = data.split('\n').filter(l => l.trim() !== '');
    const result = lines.map(line => {
      const parts = line.split(delimiter);
      return {
        alpha: parts[0]?.trim() || '-',
        beta: parts[1]?.trim() || '-',
        gamma: parts.slice(2).join(delimiter)?.trim() || '-',
      };
    });
    setParsedRows(result);
  }, [data, delimiter]);

  const handleProcess = () => {
    // Ručné spracovanie je teraz automatizované cez useEffect
  };

  return (
    <div className="absolute bottom-6 left-6 z-[1000] font-mono">
      <AnimatePresence mode="wait">
        {!isExpanded ? (
          <motion.button
            key="button"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onClick={() => setIsExpanded(true)}
            className="flex items-center gap-2 bg-purple-900/80 hover:bg-purple-800 text-purple-300 px-4 py-3 rounded-lg border border-purple-500/50 backdrop-blur-md transition-colors text-xs uppercase font-bold shadow-lg shadow-purple-900/20"
          >
            <Database size={16} /> Tri-Modulárna Distribúcia
          </motion.button>
        ) : (
          <motion.div
            key="widget"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="bg-[#0a0a12]/95 p-4 rounded-xl border border-purple-500/50 backdrop-blur-md w-[480px] shadow-lg shadow-purple-900/20 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between border-b border-purple-900/50 pb-2">
              <h3 className="text-purple-400 font-bold text-sm tracking-wider flex items-center gap-2 uppercase">
                <Database size={16} /> Tri-Modular Data Dist
              </h3>
              <button onClick={() => setIsExpanded(false)} className="text-slate-400 hover:text-white transition-colors">
                <X size={16} />
              </button>
            </div>

            <div className="flex gap-2 items-center">
              <span className="text-xs text-slate-400 uppercase">Definičný oddeľovač:</span>
              <input
                value={delimiter}
                onChange={(e) => setDelimiter(e.target.value)}
                className="bg-black/60 border border-purple-900 focus:border-purple-500 text-purple-300 px-2 py-1 rounded outline-none text-xs w-16 text-center"
              />
            </div>

            <textarea
              value={data}
              onChange={(e) => setData(e.target.value)}
              placeholder="[ZDROJOVÝ DATASET] Vložte dáta..."
              className="w-full h-24 bg-black/60 border border-purple-900 focus:border-purple-500 rounded-lg p-2 text-purple-100 outline-none text-xs resize-none"
            />

            <button
              onClick={handleProcess}
              className="flex items-center justify-center gap-2 bg-purple-800/80 hover:bg-purple-700 text-purple-100 py-2 rounded-lg border border-purple-500/30 transition-colors text-xs font-bold uppercase"
            >
              <Play size={14} /> Transformovať Core
            </button>

            {parsedRows.length > 0 && (
              <div className="max-h-48 overflow-y-auto mt-2 border border-purple-900/50 rounded-lg custom-scrollbar">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-purple-950/80 sticky top-0">
                    <tr>
                      <th className="p-2 text-purple-300 font-bold border-b border-purple-900/50 w-1/3">[FIELD_ALPHA]</th>
                      <th className="p-2 text-purple-300 font-bold border-b border-purple-900/50 w-1/3">[FIELD_BETA]</th>
                      <th className="p-2 text-purple-300 font-bold border-b border-purple-900/50 w-1/3">[FIELD_GAMMA]</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsedRows.map((row, idx) => (
                      <tr key={idx} className="border-b border-purple-900/30 hover:bg-purple-900/20">
                        <td className="p-2 text-slate-300 break-all">{row.alpha}</td>
                        <td className="p-2 text-slate-300 break-all">{row.beta}</td>
                        <td className="p-2 text-slate-300 break-all font-semibold">{row.gamma}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #581c87; border-radius: 10px; }
      `}</style>
    </div>
  );
}