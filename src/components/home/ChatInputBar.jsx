import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { Send, Paperclip, X } from 'lucide-react';
import PromptTemplates from '@/components/PromptTemplates';
import VoiceRecorder from '@/components/VoiceRecorder';
import { MAX_INPUT_CHARS } from '@/utils/security';

export default function ChatInputBar({
  input, setInput,
  uploadedFiles, onRemoveFile,
  isAITyping, isUploading,
  onFileUpload, onVoiceRecording,
  onCommand, onKeyPress,
  showTemplates, setShowTemplates,
}) {
  const fileInputRef = useRef(null);

  return (
    <div className="mt-4 space-y-2 relative">
      <PromptTemplates
        onSelect={(template) => { setInput(template); setShowTemplates(false); }}
        isVisible={showTemplates}
      />

      {uploadedFiles.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {uploadedFiles.map((file, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 bg-cyan-900/20 border border-cyan-800 rounded-lg px-3 py-2 text-xs"
            >
              <Paperclip size={12} className="text-cyan-400" />
              <span className="text-slate-300 max-w-[150px] truncate">{file.name}</span>
              <button onClick={() => onRemoveFile(idx)} className="text-red-400 hover:text-red-300 transition-colors">
                <X size={14} />
              </button>
            </motion.div>
          ))}
        </div>
      )}

      <motion.div
        className="flex gap-2"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={onFileUpload}
          multiple
          accept="image/*,.pdf,.txt,.doc,.docx,.xlsx,.csv,audio/*"
          className="hidden"
        />
        <motion.button
          onClick={() => fileInputRef.current?.click()}
          disabled={isAITyping || isUploading}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="bg-purple-900/50 border border-purple-700 text-purple-300 px-4 py-3 hover:bg-purple-800/50 transition-all rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
          title="Upload súborov (obrázky, PDF, audio)"
        >
          {isUploading ? (
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
              <Paperclip size={18} />
            </motion.div>
          ) : (
            <Paperclip size={18} />
          )}
        </motion.button>

        <VoiceRecorder onRecordingComplete={onVoiceRecording} disabled={isAITyping || isUploading} />

        <div className="flex-1 relative">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={onKeyPress}
            onFocus={() => setShowTemplates(true)}
            onBlur={() => setTimeout(() => setShowTemplates(false), 200)}
            disabled={isAITyping}
            className="w-full bg-black border border-cyan-800 rounded-lg px-4 py-3 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            placeholder={isAITyping ? 'AI generuje odpoveď...' : `Direktíva... (${MAX_INPUT_CHARS - input.length})`}
            maxLength={MAX_INPUT_CHARS}
          />
        </div>
        <motion.button
          onClick={onCommand}
          disabled={isAITyping || (!input.trim() && uploadedFiles.length === 0)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="bg-cyan-600 text-black px-4 md:px-6 py-3 font-bold hover:bg-cyan-400 transition-all uppercase text-sm rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-cyan-600/50"
        >
          <Send size={16} />
          <span className="hidden md:inline">Execute</span>
        </motion.button>
      </motion.div>
    </div>
  );
}