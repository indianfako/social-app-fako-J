import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Trash2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { sanitizeUserInput } from '@/utils/security';

export default function CommentSection({ post }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [text, setText] = useState('');

  const { data: comments = [] } = useQuery({
    queryKey: ['comments', post.id],
    queryFn: () => base44.entities.Comment.filter({ post_id: post.id }, 'created_date', 100),
  });

  const addComment = useMutation({
    mutationFn: (data) => base44.entities.Comment.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', post.id] });
      setText('');
    },
  });

  const deleteComment = useMutation({
    mutationFn: (id) => base44.entities.Comment.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', post.id] });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim() || !user) return;
    addComment.mutate({
      post_id: post.id,
      content: sanitizeUserInput(text.trim()),
      author_name: user.full_name || user.email?.split('@')[0] || 'Anonym',
      author_avatar: user.avatar_url || '',
    });
  };

  const handleDelete = (id) => {
    deleteComment.mutate(id);
  };

  return (
    <div className="px-4 pb-3 pt-2 border-t border-[#3E4042]">
      <div className="space-y-2 mb-3 max-h-60 overflow-y-auto custom-scrollbar">
        <AnimatePresence>
          {comments.map((c) => {
            const isMe = c.created_by_id === user?.id;
            const canDelete = isMe || user?.role === 'admin';
            return (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`flex gap-2 group ${isMe ? 'flex-row-reverse' : ''}`}
              >
                <div className="w-7 h-7 rounded-full bg-cyan-700 flex items-center justify-center text-xs font-bold text-white flex-shrink-0 overflow-hidden">
                  {c.author_avatar ? (
                    <img src={c.author_avatar} className="w-full h-full object-cover" alt="" />
                  ) : (
                    c.author_name?.charAt(0)?.toUpperCase()
                  )}
                </div>
                <div className={`max-w-[75%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                  <div className={`rounded-2xl px-3 py-1.5 ${isMe ? 'bg-cyan-600 text-white rounded-br-none' : 'bg-[#3A3B3C] text-[#E4E6EB] rounded-bl-none'}`}>
                    {!isMe && <div className="text-[11px] text-cyan-300 font-medium">{c.author_name}</div>}
                    <div className="text-[13px] break-words whitespace-pre-wrap">{c.content}</div>
                  </div>
                  {canDelete && (
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="text-[10px] text-[#B0B3B8] hover:text-red-400 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1"
                    >
                      <Trash2 size={10} /> Odstrániť
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {comments.length === 0 && (
          <p className="text-center text-[12px] text-[#B0B3B8] py-2">Zatiaľ žiadne komentáre. Buď prvý!</p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 items-center">
        <div className="w-7 h-7 rounded-full bg-cyan-700 flex items-center justify-center text-xs font-bold text-white flex-shrink-0 overflow-hidden">
          {user?.avatar_url ? (
            <img src={user.avatar_url} className="w-full h-full object-cover" alt="" />
          ) : (
            user?.full_name?.charAt(0)?.toUpperCase() || 'U'
          )}
        </div>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Napísať komentár..."
          maxLength={1000}
          className="flex-1 bg-[#3A3B3C] border-none rounded-full px-4 py-1.5 text-sm text-[#E4E6EB] placeholder-[#B0B3B8] outline-none focus:ring-1 focus:ring-cyan-500"
        />
        <button
          type="submit"
          disabled={!text.trim() || addComment.isPending}
          className="bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-full p-1.5 w-8 h-8 flex items-center justify-center transition-colors"
        >
          <Send size={15} />
        </button>
      </form>
    </div>
  );
}