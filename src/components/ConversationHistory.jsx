import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Plus, Trash2, Users } from 'lucide-react';

export default function ConversationHistory({ 
  conversations, 
  currentId, 
  onSelect, 
  onCreate, 
  onDelete,
  isVisible 
}) {
  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="bg-slate-900/50 backdrop-blur-sm border border-cyan-900/50 rounded-xl p-4 h-full overflow-y-auto"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-bold text-cyan-400 uppercase flex items-center gap-2">
          <MessageSquare size={14} />
          História
        </h3>
        <motion.button
          onClick={onCreate}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="p-1.5 bg-cyan-600 text-black rounded hover:bg-cyan-500 transition-colors"
        >
          <Plus size={14} />
        </motion.button>
      </div>

      <div className="space-y-2">
        <AnimatePresence>
          {conversations.map(conv => (
            <motion.div
              key={conv.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`p-3 rounded-lg border cursor-pointer transition-all group ${
                currentId === conv.id 
                  ? 'bg-cyan-900/30 border-cyan-600' 
                  : 'bg-slate-800/30 border-slate-700 hover:border-cyan-800'
              }`}
              onClick={() => onSelect(conv.id)}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm text-slate-200 truncate font-medium">{conv.title}</h4>
                  <p className="text-[10px] text-slate-500 mt-1">
                    {conv.messages?.length || 0} správ
                  </p>
                  {conv.shared_with?.length > 0 && (
                    <div className="flex items-center gap-1 mt-1">
                      <Users size={10} className="text-purple-400" />
                      <span className="text-[10px] text-purple-400">Zdieľané</span>
                    </div>
                  )}
                </div>
                <motion.button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(conv.id);
                  }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="opacity-0 group-hover:opacity-100 p-1 text-red-400 hover:text-red-300 transition-all"
                >
                  <Trash2 size={12} />
                </motion.button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {conversations.length === 0 && (
          <p className="text-xs text-slate-500 text-center py-8">
            Zatiaľ žiadne konverzácie
          </p>
        )}
      </div>
    </motion.div>
  );
}