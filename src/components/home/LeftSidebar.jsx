import React from 'react';
import RomeistikaWidget from '@/components/sidebar/RomeistikaWidget';
import StudioPLWidget from '@/components/sidebar/StudioPLWidget';
import ConversationHistory from '@/components/ConversationHistory';

export default function LeftSidebar({
  showHistory,
  conversations, currentConversationId,
  onSelectConversation, onCreateConversation, onDeleteConversation,
}) {
  return (
    <aside className="lg:col-span-1 flex flex-col gap-4 overflow-y-auto max-h-[calc(100vh-200px)] pr-1 scrollbar-thin scrollbar-thumb-cyan-900 scrollbar-track-transparent">
      <RomeistikaWidget />
      <StudioPLWidget />
      {showHistory && (
        <ConversationHistory
          conversations={conversations}
          currentId={currentConversationId}
          onSelect={onSelectConversation}
          onCreate={onCreateConversation}
          onDelete={onDeleteConversation}
          isVisible={showHistory}
        />
      )}
    </aside>
  );
}