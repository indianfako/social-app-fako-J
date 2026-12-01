import { motion } from 'framer-motion';
import { Brain, Smile, GraduationCap, Sparkles } from 'lucide-react';

const modes = [
  { id: 'technical', label: 'Technical', icon: Brain, desc: 'Presný a technický' },
  { id: 'friendly', label: 'Friendly', icon: Smile, desc: 'Priateľský a ľahký' },
  { id: 'expert', label: 'Expert', icon: GraduationCap, desc: 'Hlboká analýza' },
  { id: 'creative', label: 'Creative', icon: Sparkles, desc: 'Kreatívny prístup' }
];

export default function AIModeSwitcher({ currentMode, onChange }) {
  return (
    <div className="flex gap-2 flex-wrap">
      {modes.map(mode => {
        const Icon = mode.icon;
        const isActive = currentMode === mode.id;
        
        return (
          <motion.button
            key={mode.id}
            onClick={() => onChange(mode.id)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
              isActive 
                ? 'bg-cyan-600 border-cyan-500 text-black' 
                : 'bg-slate-900/50 border-cyan-900 text-cyan-400 hover:bg-slate-800/50'
            }`}
            title={mode.desc}
          >
            <Icon size={12} />
            {mode.label}
          </motion.button>
        );
      })}
    </div>
  );
}