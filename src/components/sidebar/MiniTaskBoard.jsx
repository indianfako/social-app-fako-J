import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckSquare, Square, Plus, Trash2, Flame } from 'lucide-react';

const TASKS_STORAGE_KEY = 'cm_mini_tasks_v1';
const DEFAULT_TASKS = [
  { id: 1, text: 'Skontrolovať anomálie', done: false, priority: true },
  { id: 2, text: 'Aktualizovať správu', done: false, priority: false },
];

export default function MiniTaskBoard() {
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem(TASKS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch { /* ignore */ }
    return DEFAULT_TASKS;
  });
  const [input, setInput] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch { /* ignore */ }
  }, [tasks]);

  const addTask = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    setTasks(prev => [...prev, { id: Date.now(), text: trimmed, done: false, priority: false }]);
    setInput('');
    setAdding(false);
  };

  const toggle = (id) => setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const remove = (id) => setTasks(prev => prev.filter(t => t.id !== id));
  const togglePriority = (id) => setTasks(prev => prev.map(t => t.id === id ? { ...t, priority: !t.priority } : t));

  const done = tasks.filter(t => t.done).length;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-slate-900/50 backdrop-blur-sm border border-amber-900/40 rounded-xl p-4"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <CheckSquare size={13} className="text-amber-400" />
          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Micro Tasks</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[9px] text-slate-600">{done}/{tasks.length}</span>
          <motion.button
            onClick={() => setAdding(a => !a)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="w-5 h-5 rounded bg-amber-600/30 border border-amber-700/50 text-amber-400 flex items-center justify-center"
          >
            <Plus size={11} />
          </motion.button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-slate-800 rounded-full mb-3 overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-amber-600 to-amber-400 rounded-full"
          animate={{ width: tasks.length ? `${(done / tasks.length) * 100}%` : '0%' }}
          transition={{ duration: 0.5 }}
        />
      </div>

      <AnimatePresence>
        {adding && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-2 flex gap-1"
          >
            <input
              autoFocus
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addTask()}
              placeholder="Nová úloha..."
              className="flex-1 bg-black border border-amber-900/50 rounded-lg px-2 py-1.5 text-[10px] text-slate-200 placeholder-slate-600 outline-none focus:border-amber-600"
            />
            <button onClick={addTask} className="px-2 bg-amber-700 text-black rounded-lg text-[10px] font-bold">+</button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-1.5 max-h-40 overflow-y-auto">
        <AnimatePresence>
          {tasks.map(task => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="flex items-center gap-2 group"
            >
              <button onClick={() => toggle(task.id)} className="flex-shrink-0 text-slate-500 hover:text-amber-400 transition-colors">
                {task.done
                  ? <CheckSquare size={13} className="text-amber-400" />
                  : <Square size={13} />}
              </button>
              <span className={`flex-1 text-[10px] leading-tight ${task.done ? 'line-through text-slate-600' : 'text-slate-300'}`}>
                {task.text}
              </span>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => togglePriority(task.id)}>
                  <Flame size={10} className={task.priority ? 'text-orange-400' : 'text-slate-700'} />
                </button>
                <button onClick={() => remove(task.id)}>
                  <Trash2 size={10} className="text-slate-700 hover:text-red-400 transition-colors" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}