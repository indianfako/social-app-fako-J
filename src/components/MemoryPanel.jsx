import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Plus, Trash2, Tag, Search, ChevronDown, Check } from 'lucide-react';
import { useState } from 'react';
import { Drawer } from 'vaul';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export default function MemoryPanel({ isVisible }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMemory, setNewMemory] = useState({ key: '', value: '', category: 'fact', tags: '' });
  const [categoryDrawerOpen, setCategoryDrawerOpen] = useState(false);

  const CATEGORIES = [
    { value: 'preference', label: 'Preferencie' },
    { value: 'fact', label: 'Fakty' },
    { value: 'context', label: 'Kontext' },
    { value: 'task', label: 'Úlohy' },
    { value: 'other', label: 'Iné' },
  ];
  const queryClient = useQueryClient();

  const { data: memories = [] } = useQuery({
    queryKey: ['memories'],
    queryFn: () => base44.entities.Memory.list('-created_date', 100),
  });

  const createMemoryMutation = useMutation({
    mutationFn: (data) => base44.entities.Memory.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memories'] });
      setNewMemory({ key: '', value: '', category: 'fact', tags: '' });
      setShowAddForm(false);
    },
  });

  const deleteMemoryMutation = useMutation({
    mutationFn: (id) => base44.entities.Memory.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memories'] });
    },
  });

  const handleAddMemory = () => {
    if (!newMemory.key || !newMemory.value) return;
    const tags = newMemory.tags.split(',').map(t => t.trim()).filter(Boolean);
    createMemoryMutation.mutate({ ...newMemory, tags });
  };

  const filteredMemories = memories.filter(m => 
    m.key.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.value.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.tags?.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const categoryColors = {
    preference: 'bg-purple-900/20 border-purple-700 text-purple-400',
    fact: 'bg-cyan-900/20 border-cyan-700 text-cyan-400',
    context: 'bg-green-900/20 border-green-700 text-green-400',
    task: 'bg-amber-900/20 border-amber-700 text-amber-400',
    other: 'bg-slate-900/20 border-slate-700 text-slate-400'
  };

  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="bg-slate-900/50 backdrop-blur-sm border border-cyan-900/50 rounded-xl p-4 h-full overflow-y-auto"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-bold text-cyan-400 uppercase flex items-center gap-2">
          <Brain size={14} />
          AI Pamäť
        </h3>
        <motion.button
          onClick={() => setShowAddForm(!showAddForm)}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="p-1.5 bg-cyan-600 text-black rounded hover:bg-cyan-500 transition-colors"
        >
          <Plus size={14} />
        </motion.button>
      </div>

      <div className="mb-3">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Vyhľadať v pamäti..."
            className="w-full bg-black border border-cyan-800 rounded-lg pl-9 pr-3 py-2 text-xs focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/20 outline-none"
          />
        </div>
      </div>

      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-3 p-3 bg-slate-800/50 border border-cyan-800 rounded-lg space-y-2"
          >
            <input
              type="text"
              value={newMemory.key}
              onChange={(e) => setNewMemory({ ...newMemory, key: e.target.value })}
              placeholder="Kľúč (napr. 'user_name')"
              className="w-full bg-black border border-slate-700 rounded px-2 py-1 text-xs"
            />
            <textarea
              value={newMemory.value}
              onChange={(e) => setNewMemory({ ...newMemory, value: e.target.value })}
              placeholder="Hodnota..."
              className="w-full bg-black border border-slate-700 rounded px-2 py-1 text-xs h-16 resize-none"
            />
            <Drawer.Root open={categoryDrawerOpen} onOpenChange={setCategoryDrawerOpen}>
              <Drawer.Trigger asChild>
                <button className="w-full bg-black border border-slate-700 rounded px-2 py-1.5 text-xs text-left flex items-center justify-between text-cyan-300">
                  <span>{CATEGORIES.find(c => c.value === newMemory.category)?.label}</span>
                  <ChevronDown size={12} className="text-slate-500" />
                </button>
              </Drawer.Trigger>
              <Drawer.Portal>
                <Drawer.Overlay className="fixed inset-0 bg-black/60 z-[200]" />
                <Drawer.Content className="fixed bottom-0 left-0 right-0 z-[201] bg-gray-950 border-t border-cyan-900/50 rounded-t-2xl p-4" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 1rem)' }}>
                  <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-4" />
                  <p className="text-xs font-bold text-cyan-400 uppercase mb-3">Vybrať kategóriu</p>
                  <div className="space-y-1">
                    {CATEGORIES.map(cat => (
                      <button
                        key={cat.value}
                        onClick={() => { setNewMemory({ ...newMemory, category: cat.value }); setCategoryDrawerOpen(false); }}
                        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm transition-colors ${
                          newMemory.category === cat.value ? 'bg-cyan-900/40 text-cyan-300 border border-cyan-700' : 'text-slate-300 hover:bg-white/5'
                        }`}
                      >
                        {cat.label}
                        {newMemory.category === cat.value && <Check size={14} className="text-cyan-400" />}
                      </button>
                    ))}
                  </div>
                </Drawer.Content>
              </Drawer.Portal>
            </Drawer.Root>
            <input
              type="text"
              value={newMemory.tags}
              onChange={(e) => setNewMemory({ ...newMemory, tags: e.target.value })}
              placeholder="Tagy (oddelené čiarkou)"
              className="w-full bg-black border border-slate-700 rounded px-2 py-1 text-xs"
            />
            <motion.button
              onClick={handleAddMemory}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-cyan-600 text-black py-1.5 rounded text-xs font-bold hover:bg-cyan-500"
            >
              Uložiť do pamäte
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-2">
        <AnimatePresence>
          {filteredMemories.map(memory => (
            <motion.div
              key={memory.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`p-3 rounded-lg border group ${categoryColors[memory.category]}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-white truncate">{memory.key}</h4>
                  <p className="text-xs text-slate-300 mt-1 break-words">{memory.value}</p>
                  {memory.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {memory.tags.map((tag, idx) => (
                        <span key={idx} className="flex items-center gap-1 text-[10px] bg-black/30 px-1.5 py-0.5 rounded">
                          <Tag size={8} />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <motion.button
                  onClick={() => deleteMemoryMutation.mutate(memory.id)}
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

        {filteredMemories.length === 0 && (
          <p className="text-xs text-slate-500 text-center py-8">
            {searchTerm ? 'Nič nenájdené' : 'Žiadne pamäte'}
          </p>
        )}
      </div>
    </motion.div>
  );
}