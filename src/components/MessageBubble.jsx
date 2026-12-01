import { motion } from 'framer-motion';
import { Terminal, Cpu, Paperclip, Volume2, Download, Mail, RefreshCw, Trash2, Wand2, Sparkles, Film, Zap, Share2, Loader2, Check, Edit3 } from 'lucide-react';
import MarkdownMessage from './MarkdownMessage';
import { useState, forwardRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';

const MessageBubble = forwardRef(function MessageBubble({ message, index, onRegenerate, onDelete, onEnhance }, ref) {
  const isUser = message.role === 'user';
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [isPosted, setIsPosted] = useState(false);

  const speak = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'sk-SK';
      utterance.rate = 0.9;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const extractImageUrl = (text) => {
    const match = text.match(/!\[.*?\]\((https?:\/\/[^\)]+)\)/);
    return match ? match[1] : null;
  };

  const imageUrl = !isUser ? extractImageUrl(message.text) : null;

  const downloadImage = async () => {
    if (!imageUrl) return;
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `ai-image-${Date.now()}.png`;
    link.click();
  };

  const sendImageByEmail = async () => {
    const email = prompt('Zadajte email adresu:');
    if (!email || !imageUrl) return;
    
    setIsSending(true);
    try {
      await base44.integrations.Core.SendEmail({
        to: email,
        subject: 'AI Vygenerovaný Obrázok',
        body: `Tu je tvoj obrázok:\n\n${imageUrl}`
      });
      alert('✉️ Email odoslaný!');
    } catch (error) {
      alert('❌ Odoslanie zlyhalo');
    }
    setIsSending(false);
  };

  const regenerateImage = () => {
    if (onRegenerate) {
      const promptMatch = message.text.match(/!\[(.*?)\]/);
      const prompt = promptMatch ? promptMatch[1] : 'obrázok';
      onRegenerate(prompt);
    }
  };

  const deleteMessage = () => {
    if (onDelete && confirm('Vymazať túto správu?')) {
      onDelete(index);
    }
  };

  const postToSocial = async () => {
    if (!user) {
      alert("Musíte byť prihlásený pre zdieľanie príspevkov.");
      return;
    }
    
    setIsPosting(true);
    try {
      const content = message.text.replace(/!\[.*?\]\((https?:\/\/[^\)]+)\)/g, '').trim() || "Pozrite si tento vygenerovaný obsah!";
      
      await base44.entities.Post.create({
        content: content,
        image_url: imageUrl || "",
        author_name: user.full_name || user.email.split('@')[0],
        author_avatar: "",
        media_type: imageUrl ? "image" : "text",
        mood: "excited"
      });
      
      setIsPosted(true);
      setTimeout(() => setIsPosted(false), 3000);
    } catch (error) {
      console.error(error);
      alert('❌ Zdieľanie zlyhalo. Skúste znova.');
    }
    setIsPosting(false);
  };

  const redirectToSocialForm = () => {
    const content = message.text.replace(/!\[.*?\]\((https?:\/\/[^\)]+)\)/g, '').trim();
    navigate('/socialna-siet', { state: { prefillPost: content, prefillImage: imageUrl || '' } });
  };
  
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      transition={{ 
        duration: 0.4,
        delay: 0.05,
        type: "spring",
        stiffness: 200,
        damping: 20
      }}
      className={`p-4 rounded-lg relative overflow-hidden ${
        isUser 
          ? 'bg-cyan-900/20 ml-12 border-l-2 border-cyan-500' 
          : 'bg-slate-900/40 mr-12 border-r-2 border-purple-500'
      }`}
    >
      {/* Shine effect on entry */}
      <motion.div
        initial={{ x: '-100%' }}
        animate={{ x: '200%' }}
        transition={{ duration: 0.8, delay: 0.1 }}
        className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none"
      />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            {isUser ? (
              <Terminal size={12} className="text-cyan-500" />
            ) : (
              <Cpu size={12} className="text-purple-500" />
            )}
            <span className="text-[10px] font-bold uppercase text-slate-500">
              {isUser ? 'USER TERMINAL' : 'AI ASSISTANT'}
            </span>
          </div>
          {!isUser && (
            <motion.button
              onClick={() => speak(message.text)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`p-1 rounded transition-colors ${
                isSpeaking ? 'bg-purple-600 text-white' : 'bg-purple-900/30 text-purple-400 hover:bg-purple-800/50'
              }`}
            >
              <Volume2 size={12} />
            </motion.button>
          )}
        </div>
        
        {message.files && message.files.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {message.files.map((file, idx) => (
              <a
                key={idx}
                href={file.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 bg-cyan-800/30 border border-cyan-700/50 rounded px-2 py-1 text-[10px] text-cyan-300 hover:bg-cyan-800/50 transition-colors"
              >
                <Paperclip size={10} />
                <span className="max-w-[120px] truncate">{file.name}</span>
              </a>
            ))}
          </div>
        )}
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {isUser ? (
            <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
              {message.text}
            </p>
          ) : (
            <MarkdownMessage content={message.text} />
          )}
        </motion.div>

        {!isUser && (
          <div className="mt-3 pt-3 border-t border-purple-800/30 space-y-2">
            {/* Base actions */}
            <div className="flex flex-wrap gap-2">
              {imageUrl && (
                <>
                  <motion.button
                    onClick={downloadImage}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-900/30 border border-cyan-700 text-cyan-400 hover:bg-cyan-800/40 rounded-lg text-xs font-medium transition-all"
                  >
                    <Download size={12} />
                    Stiahnuť
                  </motion.button>
                  <motion.button
                    onClick={sendImageByEmail}
                    disabled={isSending}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-green-900/30 border border-green-700 text-green-400 hover:bg-green-800/40 rounded-lg text-xs font-medium transition-all disabled:opacity-50"
                  >
                    <Mail size={12} />
                    {isSending ? 'Posielam...' : 'Poslať'}
                  </motion.button>
                  <motion.button
                    onClick={regenerateImage}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-900/30 border border-purple-700 text-purple-400 hover:bg-purple-800/40 rounded-lg text-xs font-medium transition-all"
                  >
                    <RefreshCw size={12} />
                    Regenerovať
                  </motion.button>
                </>
              )}
              <motion.button
                onClick={deleteMessage}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-red-900/30 border border-red-700 text-red-400 hover:bg-red-800/40 rounded-lg text-xs font-medium transition-all"
              >
                <Trash2 size={12} />
                Vymazať
              </motion.button>
              
              <motion.button
                onClick={redirectToSocialForm}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-900/40 border border-indigo-600 text-indigo-300 hover:bg-indigo-800/60 shadow-md shadow-indigo-900/50 rounded-lg text-xs font-bold transition-all"
              >
                <Edit3 size={12} />
                Presmerovať do Siete
              </motion.button>

              <motion.button
                onClick={postToSocial}
                disabled={isPosting || isPosted}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-lg text-xs font-bold transition-all shadow-md ${
                  isPosted 
                    ? 'bg-green-600/20 border-green-500 text-green-400'
                    : 'bg-blue-900/40 border-blue-600 text-blue-300 hover:bg-blue-800/60 shadow-blue-900/50'
                }`}
              >
                {isPosting ? <Loader2 size={12} className="animate-spin" /> : (isPosted ? <Check size={12} /> : <Share2 size={12} />)}
                {isPosting ? 'Zdieľam...' : (isPosted ? 'Zdieľané v sieti!' : 'Priamy Post')}
              </motion.button>
            </div>

            {/* Enhance actions */}
            {onEnhance && imageUrl && (
              <div className="flex flex-wrap gap-2">
                <span className="text-[10px] text-slate-500 uppercase w-full">✨ Vylepšiť fotku:</span>
                {[
                  { style: 'modern', icon: Wand2, label: 'Modernizovať', color: 'cyan' },
                  { style: 'restore', icon: Sparkles, label: 'Obnoviť', color: 'amber' },
                  { style: 'cinematic', icon: Film, label: 'Kinematograf.', color: 'purple' },
                  { style: 'hdr', icon: Zap, label: 'HDR', color: 'green' },
                ].map(({ style, icon: Icon, label, color }) => (
                  <motion.button
                    key={style}
                    onClick={() => onEnhance(imageUrl, label, style)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 bg-${color}-900/30 border border-${color}-700 text-${color}-400 hover:bg-${color}-800/40 rounded-lg text-xs font-medium transition-all`}
                  >
                    <Icon size={12} />
                    {label}
                  </motion.button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Corner accent */}
      <div className={`absolute top-0 ${isUser ? 'left-0' : 'right-0'} w-8 h-8`}>
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 0.3, scale: 1 }}
          transition={{ delay: 0.3 }}
          className={`w-full h-full ${
            isUser ? 'bg-cyan-500' : 'bg-purple-500'
          } blur-xl`}
        />
      </div>
    </motion.div>
  );
});

export default MessageBubble;