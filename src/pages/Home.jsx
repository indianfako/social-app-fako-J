import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { useAuth } from '@/lib/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { base44 } from '@/api/base44Client';

import { useConversations } from '@/hooks/useConversations';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { useChatActions } from '@/hooks/useChatActions';

import HomeHeader from '@/components/home/HomeHeader';
import HomeToolbar from '@/components/home/HomeToolbar';
import ChatConsole from '@/components/home/ChatConsole';
import LeftSidebar from '@/components/home/LeftSidebar';
import RightSidebar from '@/components/home/RightSidebar';
import MobileDrawers from '@/components/home/MobileDrawers';
import PullToRefreshIndicator from '@/components/home/PullToRefreshIndicator';
import AIPostComposer from '@/components/AIPostComposer';

export default function Home() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const isMobile = useIsMobile();

  // UI state
  const [aiMode, setAiMode] = useState('technical');
  const [showTemplates, setShowTemplates] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showMemory, setShowMemory] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [webSearchEnabled, setWebSearchEnabled] = useState(false);

  // Refs
  const pageRef = useRef(null);
  const chatEndRef = useRef(null);

  // Memories query (conversations are managed inside useConversations)
  const { data: memories = [], refetch: refetchMemories } = useQuery({
    queryKey: ['memories'],
    queryFn: () => base44.entities.Memory.list('-created_date', 100),
  });

  // Ref so conversation callbacks can reach chat actions (declared below)
  const actionsRef = useRef(null);

  // Conversation management
  const {
    conversations,
    refetchConversations,
    currentConversationId,
    createNewConversation,
    loadConversation,
    saveConversation,
    deleteConversation,
  } = useConversations({
    onChatClear: () => actionsRef.current?.setChat([]),
    onConversationLoaded: (conv) => {
      actionsRef.current?.setChat(conv.messages || []);
      setAiMode(conv.ai_mode || 'technical');
    },
  });

  // Chat actions (commands, file uploads, AI calls)
  const actions = useChatActions({
    user,
    memories,
    aiMode,
    webSearchEnabled,
    saveConversation,
  });
  actionsRef.current = actions;

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [actions.chat, actions.isAITyping]);

  // Pull to refresh
  const { pullY, isRefreshing, onTouchStart, onTouchMove, onTouchEnd } = usePullToRefresh({
    onRefresh: async () => {
      await Promise.all([refetchConversations(), refetchMemories()]);
    },
    scrollRef: pageRef,
  });

  const handleKeyPress = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      actions.handleCommand();
    }
  }, [actions]);

  return (
    <main
      ref={pageRef}
      className="min-h-screen bg-[#050505] text-cyan-400 p-4 md:p-6 font-mono selection:bg-cyan-500/30"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* Background */}
      <div className="fixed inset-0 opacity-20 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-950/20 via-transparent to-purple-950/20" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.03)_1px,transparent_1px)] bg-[size:50px_50px]" />
      </div>

      <div className="relative max-w-7xl mx-auto">
        <PullToRefreshIndicator pullY={pullY} isRefreshing={isRefreshing} />

        <HomeHeader />

        <HomeToolbar
          i18n={i18n} t={t}
          showHistory={showHistory} setShowHistory={setShowHistory}
          webSearchEnabled={webSearchEnabled} setWebSearchEnabled={setWebSearchEnabled}
          showMemory={showMemory} setShowMemory={setShowMemory}
          aiMode={aiMode} setAiMode={setAiMode}
          chat={actions.chat}
          onOpenComposer={() => setComposerOpen(true)}
        />

        {/* Mobile Drawers */}
        {isMobile && (
          <MobileDrawers
            showHistory={showHistory} setShowHistory={setShowHistory}
            showMemory={showMemory} setShowMemory={setShowMemory}
            conversations={conversations}
            currentConversationId={currentConversationId}
            onSelectConversation={loadConversation}
            onCreateConversation={createNewConversation}
            onDeleteConversation={deleteConversation}
          />
        )}

        {/* Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {!isMobile && (
            <LeftSidebar
              showHistory={showHistory}
              conversations={conversations}
              currentConversationId={currentConversationId}
              onSelectConversation={loadConversation}
              onCreateConversation={createNewConversation}
              onDeleteConversation={deleteConversation}
              onActionSelect={(cmd) => actions.setInput(cmd)}
            />
          )}

          <ChatConsole
            chat={actions.chat}
            isAITyping={actions.isAITyping}
            isUploading={actions.isUploading}
            isMobile={isMobile}
            input={actions.input}
            setInput={actions.setInput}
            uploadedFiles={actions.uploadedFiles}
            onRemoveFile={actions.removeFile}
            showTemplates={showTemplates}
            setShowTemplates={setShowTemplates}
            onFileUpload={actions.handleFileUpload}
            onVoiceRecording={actions.handleVoiceRecording}
            onCommand={actions.handleCommand}
            onKeyPress={handleKeyPress}
            onDeleteMessage={(idx) => actions.setChat(prev => prev.filter((_, i) => i !== idx))}
            onRegenerate={actions.handleImageGeneration}
            onEnhance={actions.handlePhotoEnhance}
            chatEndRef={chatEndRef}
          />

          {!isMobile && (
            <RightSidebar
              showMemory={showMemory}
              onActionSelect={(cmd) => actions.setInput(cmd)}
            />
          )}
        </div>
      </div>

      <AIPostComposer isOpen={composerOpen} onClose={() => setComposerOpen(false)} />
    </main>
  );
}