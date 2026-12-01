import React from 'react';
import RomeistikaWidget from '@/components/sidebar/RomeistikaWidget';
import StudioPLWidget from '@/components/sidebar/StudioPLWidget';
import TvPlBroadcastWidget from '@/components/sidebar/TvPlBroadcastWidget';
import DataNodeWidget from '@/components/sidebar/DataNodeWidget';
import ConversationHistory from '@/components/ConversationHistory';

export default function LeftSidebar({
  showHistory,
  conversations, currentConversationId,
  onSelectConversation, onCreateConversation, onDeleteConversation,
  onActionSelect,
}) {
  return (
    <aside className="lg:col-span-1 flex flex-col gap-4 overflow-y-auto max-h-[calc(100vh-200px)] pr-1 scrollbar-thin scrollbar-thumb-cyan-900 scrollbar-track-transparent">
      <TvPlBroadcastWidget onSendOutput={onActionSelect} />
      <RomeistikaWidget />
      <StudioPLWidget />
      <DataNodeWidget onSendOutput={onActionSelect} />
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