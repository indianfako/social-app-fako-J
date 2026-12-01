import { motion } from 'framer-motion';
import { Zap, Code, Image, Search, FileText, Sparkles } from 'lucide-react';

const templates = [
  {
    icon: Search,
    label: "Web Search",
    prompt: "Vyhľadaj aktuálne informácie o:",
    color: "cyan"
  },
  {
    icon: Code,
    label: "Kód Analýza",
    prompt: "Analyzuj tento kód a navrhni optimalizácie:",
    color: "purple"
  },
  {
    icon: Image,
    label: "Generuj Obrázok",
    prompt: "Vytvor obrázok s touto témou:",
    color: "pink"
  },
  {
    icon: FileText,
    label: "Sumár Dokumentu",
    prompt: "Zhrň tento dokument a vytiahni kľúčové body:",
    color: "green"
  },
  {
    icon: Sparkles,
    label: "Kreatívny Nápad",
    prompt: "Vygeneruj kreatívne nápady pre:",
    color: "amber"
  },
  {
    icon: Zap,
    label: "Rýchla Odpoveď",
    prompt: "Odpovedz stručne a technicky na:",
    color: "red"
  }
];

export default function PromptTemplates({ onSelect, isVisible }) {
  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="absolute bottom-full left-0 right-0 mb-2 bg-slate-900 border border-cyan-900/50 rounded-lg p-3 shadow-2xl"
    >
      <div className="text-[10px] text-cyan-500 font-bold mb-2 uppercase">⚡ Quick Templates</div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
        {templates.map((template, idx) => {
          const Icon = template.icon;
          const colorClasses = {
            cyan: "bg-cyan-900/20 border-cyan-700 text-cyan-400 hover:bg-cyan-800/30",
            purple: "bg-purple-900/20 border-purple-700 text-purple-400 hover:bg-purple-800/30",
            pink: "bg-pink-900/20 border-pink-700 text-pink-400 hover:bg-pink-800/30",
            green: "bg-green-900/20 border-green-700 text-green-400 hover:bg-green-800/30",
            amber: "bg-amber-900/20 border-amber-700 text-amber-400 hover:bg-amber-800/30",
            red: "bg-red-900/20 border-red-700 text-red-400 hover:bg-red-800/30"
          };
          
          return (
            <motion.button
              key={idx}
              onClick={() => onSelect(template.prompt)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`flex items-center gap-2 px-3 py-2 border rounded-lg text-xs font-medium transition-all ${colorClasses[template.color]}`}
            >
              <Icon size={14} />
              {template.label}
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}