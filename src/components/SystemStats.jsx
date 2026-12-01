import { motion } from 'framer-motion';
import { Zap, Lock, ShieldCheck, Activity, Database, Wifi } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function SystemStats() {
  const [voidActive, setVoidActive] = useState(false);
  const [stats, setStats] = useState({
    coreStability: 99.98,
    neuralLoad: 12.4,
    aunValue: 75.20
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => ({
        coreStability: voidActive ? 99.99 : prev.coreStability + (Math.random() - 0.5) * 0.02,
        neuralLoad: Math.max(5, Math.min(95, prev.neuralLoad + (Math.random() - 0.5) * (voidActive ? 2 : 5))),
        aunValue: prev.aunValue + (Math.random() - 0.5) * 0.5
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, [voidActive]);

  return (
    <aside className="space-y-6">
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-slate-900/50 backdrop-blur-sm border border-cyan-900 p-4 rounded-xl shadow-2xl shadow-cyan-900/10"
      >
        <h3 className="text-xs font-bold mb-4 flex items-center gap-2">
          <Zap size={14} className="text-cyan-400" />
          SYSTEM TELEMETRY
        </h3>
        <div className="space-y-3">
          <StatItem
            icon={<Activity size={12} />}
            label="Core Stability"
            value={`${stats.coreStability.toFixed(2)}%`}
            color="text-green-400"
          />
          <StatItem
            icon={<Database size={12} />}
            label="Neural Load"
            value={`${stats.neuralLoad.toFixed(1)}%`}
            color="text-amber-400"
          />
          <StatItem
            icon={<Wifi size={12} />}
            label="AUN Value"
            value={`${stats.aunValue.toFixed(2)} EUR/g`}
            color="text-yellow-500"
          />
        </div>
      </motion.div>

      <motion.button
        onClick={() => setVoidActive((v) => !v)}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.4 }}
        whileHover={{ scale: 1.02, boxShadow: voidActive ? "0 0 20px rgba(34, 197, 94, 0.4)" : "0 0 20px rgba(220, 38, 38, 0.5)" }}
        whileTap={{ scale: 0.98 }}
        className={`w-full py-4 border font-bold transition-all flex items-center justify-center gap-2 rounded-xl text-xs ${
          voidActive
            ? 'border-emerald-600 bg-emerald-950/30 text-emerald-400 hover:bg-emerald-900/40'
            : 'border-red-900 bg-red-900/10 text-red-500 hover:bg-red-900/20'
        }`}
      >
        {voidActive ? <><ShieldCheck size={16} /> OMEGA VOID AKTÍVNY</> : <><Lock size={16} /> OMEGA VOID ACTIVATION</>}
      </motion.button>
    </aside>
  );
}

function StatItem({ icon, label, value, color }) {
  return (
    <motion.div 
      className="flex justify-between items-center text-xs group"
      whileHover={{ x: 4 }}
      transition={{ duration: 0.2 }}
    >
      <span className="flex items-center gap-2 text-slate-400 group-hover:text-slate-300 transition-colors">
        {icon}
        {label}
      </span>
      <motion.span 
        className={`${color} font-mono font-bold`}
        key={value}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        {value}
      </motion.span>
    </motion.div>
  );
}