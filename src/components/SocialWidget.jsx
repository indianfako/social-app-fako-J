import { motion } from 'framer-motion';
import { Users, ExternalLink, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';

const FEED_ITEMS = [
  { id: 1, user: 'Roma Connect', text: 'Kultúrne podujatie v Košiciach 🎶', time: '2m' },
  { id: 2, user: 'UP Roma', text: 'Nové správy z komunity...', time: '15m' },
  { id: 3, user: 'Sieť', text: 'Pridaj sa k diskusii!', time: '1h' },
];

export default function SocialWidget() {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-slate-900/50 backdrop-blur-sm border border-blue-900/40 rounded-xl p-3 flex flex-col gap-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users size={13} className="text-blue-400" />
          <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Roma Connect</span>
        </div>
        <Link to="/socialna-siet">
          <ExternalLink size={11} className="text-slate-500 hover:text-blue-400 transition-colors" />
        </Link>
      </div>

      {/* Live indicator */}
      <div className="flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
        <span className="text-[9px] text-green-400 uppercase tracking-wider">Sieť online</span>
      </div>

      {/* Mock feed */}
      <div className="space-y-2 mt-1">
        {FEED_ITEMS.map((item) => (
          <div key={item.id} className="flex items-start gap-2">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-600 to-purple-700 flex-shrink-0 flex items-center justify-center">
              <Activity size={8} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] text-slate-300 leading-snug truncate">{item.text}</p>
              <p className="text-[9px] text-slate-600">{item.user} · {item.time}</p>
            </div>
          </div>
        ))}
      </div>

      <Link to="/socialna-siet">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full mt-1 text-[10px] py-1.5 rounded-lg bg-blue-900/30 border border-blue-800/50 text-blue-400 hover:bg-blue-800/40 transition-all font-bold uppercase tracking-wider"
        >
          Otvoriť sieť →
        </motion.button>
      </Link>
    </motion.div>
  );
}