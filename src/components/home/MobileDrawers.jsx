import React from 'react';
import { Drawer } from 'vaul';
import ConversationHistory from '@/components/ConversationHistory';
import MemoryPanel from '@/components/MemoryPanel';

export default function MobileDrawers({
  showHistory, setShowHistory,
  showMemory, setShowMemory,
  conversations, currentConversationId,
  onSelectConversation, onCreateConversation, onDeleteConversation,
}) {
  return (
    <>
      <Drawer.Root open={showHistory} onOpenChange={setShowHistory}>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 bg-black/70 z-40" />
          <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 bg-gray-950 border-t border-cyan-900/50 rounded-t-2xl p-4 max-h-[80vh] overflow-y-auto">
            <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-4" />
            <ConversationHistory
              conversations={conversations}
              currentId={currentConversationId}
              onSelect={(id) => { onSelectConversation(id); setShowHistory(false); }}
              onCreate={() => { onCreateConversation(); setShowHistory(false); }}
              onDelete={onDeleteConversation}
              isVisible={true}
            />
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
      <Drawer.Root open={showMemory} onOpenChange={setShowMemory}>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 bg-black/70 z-40" />
          <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 bg-gray-950 border-t border-cyan-900/50 rounded-t-2xl p-4 max-h-[80vh] overflow-y-auto">
            <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-4" />
            <MemoryPanel isVisible={true} />
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </>
  );
}