import { motion } from 'framer-motion';
import { FileSearch, Image, Mail, CheckSquare, CalendarPlus } from 'lucide-react';

const actions = [
  {
    id: 'image_analysis',
    icon: Image,
    label: 'Analyzuj Obrázok',
    color: 'pink',
    command: 'Analyzuj tento obrázok detailne a povedz mi čo vidíš:'
  },
  {
    id: 'file_extract',
    icon: FileSearch,
    label: 'Extrahuj Dáta',
    color: 'cyan',
    command: 'Extrahuj štruktúrované dáta z tohto súboru:'
  },
  {
    id: 'send_email',
    icon: Mail,
    label: 'Pošli Email',
    color: 'green',
    command: 'Pošli email na'
  },
  {
    id: 'add_task',
    icon: CheckSquare,
    label: 'Vytvor Task',
    color: 'amber',
    command: 'Vytvor úlohu:'
  },
  {
    id: 'calendar',
    icon: CalendarPlus,
    label: 'Kalendár Event',
    color: 'purple',
    command: 'Pridaj do kalendára:'
  }
];

const colorClasses = {
  pink: 'bg-pink-900/20 border-pink-700/50 text-pink-400 hover:bg-pink-800/30',
  cyan: 'bg-cyan-900/20 border-cyan-700/50 text-cyan-400 hover:bg-cyan-800/30',
  green: 'bg-green-900/20 border-green-700/50 text-green-400 hover:bg-green-800/30',
  amber: 'bg-amber-900/20 border-amber-700/50 text-amber-400 hover:bg-amber-800/30',
  purple: 'bg-purple-900/20 border-purple-700/50 text-purple-400 hover:bg-purple-800/30'
};

// Sidebar variant — vertical list for desktop side panel
export function QuickActionsSidebar({ onActionSelect }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-slate-900/50 backdrop-blur-sm border border-cyan-900/50 rounded-xl p-3 flex flex-col gap-2"
    >
      <p className="text-[9px] text-slate-500 uppercase font-bold tracking-widest mb-1">Rýchle akcie</p>
      {actions.map((action) => {
        const Icon = action.icon;
        return (
          <motion.button
            key={action.id}
            onClick={() => onActionSelect(action.command)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className={`flex items-center gap-2 px-3 py-2.5 border rounded-lg text-xs font-medium transition-all text-left w-full ${colorClasses[action.color]}`}
          >
            <Icon size={13} className="flex-shrink-0" />
            <span className="leading-tight">{action.label}</span>
          </motion.button>
        );
      })}
    </motion.div>
  );
}

// Legacy inline variant (kept for backwards compat, hidden by default)
export default function QuickActions({ onActionSelect, isVisible }) {
  if (!isVisible) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className="flex flex-wrap gap-2"
    >
      {actions.map((action) => {
        const Icon = action.icon;
        return (
          <motion.button
            key={action.id}
            onClick={() => onActionSelect(action.command)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`flex items-center gap-2 px-3 py-2 border rounded-lg text-xs font-medium transition-all ${colorClasses[action.color]}`}
          >
            <Icon size={14} />
            {action.label}
          </motion.button>
        );
      })}
    </motion.div>
  );
}