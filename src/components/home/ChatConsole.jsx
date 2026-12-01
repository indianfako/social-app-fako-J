import React from 'react';
import { AnimatePresence } from 'framer-motion';
import { Terminal } from 'lucide-react';
import MessageBubble from '@/components/MessageBubble';
import TypingIndicator from '@/components/TypingIndicator';
import ChatInputBar from '@/components/home/ChatInputBar';

export default function ChatConsole({
  chat, isAITyping, isUploading,
  input, setInput,
  uploadedFiles, onRemoveFile,
  showTemplates, setShowTemplates,
  onFileUpload, onVoiceRecording,
  onCommand, onKeyPress,
  onDeleteMessage, onRegenerate, onEnhance,
  chatEndRef,
  isMobile,
}) {
  return (
    <section className={`${!isMobile ? 'lg:col-span-2' : 'lg:col-span-3'} bg-black/50 backdrop-blur-xl border border-cyan-900/40 rounded-2xl p-4 h-[calc(100vh-280px)] md:h-[600px] flex flex-col shadow-2xl shadow-cyan-950/20 relative overflow-hidden`}>
      {/* Subtle inner glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-cyan-950/10 to-transparent pointer-events-none rounded-2xl" />

      <div className="flex-1 overflow-y-auto space-y-4 p-2 scrollbar-thin scrollbar-thumb-cyan-900 scrollbar-track-transparent relative">
        {chat.length === 0 && !isAITyping && (
          <div className="flex flex-col items-center justify-center h-full text-center gap-3">
            <Terminal size={32} className="text-cyan-700" />
            <div className="font-mono text-sm text-cyan-700 space-y-1">
              <p>&gt; SYSTEM ONLINE</p>
              <p>&gt; AGI.HORIZON V3 READY</p>
              <p className="flex items-center gap-1">&gt; Zadaj direktívu<span className="animate-pulse">_</span></p>
            </div>
          </div>
        )}
        <AnimatePresence mode="popLayout">
          {chat.map((m, i) => (
            <MessageBubble
              key={i}
              message={m}
              index={i}
              onRegenerate={onRegenerate}
              onDelete={onDeleteMessage}
              onEnhance={onEnhance}
            />
          ))}
          {isAITyping && <TypingIndicator />}
        </AnimatePresence>
        <div ref={chatEndRef} />
      </div>

      <ChatInputBar
        input={input}
        setInput={setInput}
        uploadedFiles={uploadedFiles}
        onRemoveFile={onRemoveFile}
        isAITyping={isAITyping}
        isUploading={isUploading}
        onFileUpload={onFileUpload}
        onVoiceRecording={onVoiceRecording}
        onCommand={onCommand}
        onKeyPress={onKeyPress}
        showTemplates={showTemplates}
        setShowTemplates={setShowTemplates}
      />
    </section>
  );
}