import { motion } from 'framer-motion';
import { Users, ExternalLink, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

const FALLBACK_ITEMS = [
  { id: 'f1', author_name: 'Roma Connect', content: 'Kultúrne podujatie v Košiciach', created_date: null },
  { id: 'f2', author_name: 'UP Roma', content: 'Nové správy z komunity...', created_date: null },
  { id: 'f3', author_name: 'Sieť', content: 'Pridaj sa k diskusii!', created_date: null },
];

export default function SocialWidget() {
  const { data: posts = [] } = useQuery({
    queryKey: ['social-widget-posts'],
    queryFn: () => base44.entities.Post.list('-created_date', 3),
    staleTime: 30000,
  });

  const items = posts.length > 0 ? posts.slice(0, 3) : FALLBACK_ITEMS;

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

      {/* Live feed preview */}
      <div className="space-y-2 mt-1">
        {items.map((item) => (
          <div key={item.id} className="flex items-start gap-2">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-600 to-purple-700 flex-shrink-0 flex items-center justify-center">
              <Activity size={8} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] text-slate-300 leading-snug truncate">{item.content}</p>
              <p className="text-[9px] text-slate-600">
                {item.author_name || 'Používateľ'} · {item.created_date ? new Date(item.created_date).toLocaleDateString('sk-SK') : 'Aktuálne'}
              </p>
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