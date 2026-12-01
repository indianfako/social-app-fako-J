import { Download } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ChatExport({ messages }) {
  const exportAsText = () => {
    const content = messages.map(m => {
      const role = m.role === 'user' ? 'USER' : 'AI ASSISTANT';
      const files = m.files?.length ? `\n[Files: ${m.files.map(f => f.name).join(', ')}]` : '';
      return `[${role}]${files}\n${m.text}\n`;
    }).join('\n---\n\n');
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transformer-v3-chat-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (messages.length === 0) return null;

  return (
    <motion.button
      onClick={exportAsText}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="flex items-center gap-2 px-3 py-2 bg-green-900/20 border border-green-700 text-green-400 hover:bg-green-800/30 rounded-lg text-xs font-medium transition-all"
      title="Export konverzácie"
    >
      <Download size={14} />
      Export TXT
    </motion.button>
  );
}