import { useState, useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export function useConversations({ onChatClear, onConversationLoaded }) {
  const queryClient = useQueryClient();
  const [currentConversationId, setCurrentConversationId] = useState(null);

  const { data: conversations = [], refetch: refetchConversations } = useQuery({
    queryKey: ['conversations'],
    queryFn: () => base44.entities.Conversation.list('-updated_date', 50),
  });

  const createConversationMutation = useMutation({
    mutationFn: (data) => base44.entities.Conversation.create(data),
    onSuccess: (newConv) => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      setCurrentConversationId(newConv.id);
      onChatClear?.();
    },
  });

  const updateConversationMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Conversation.update(id, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ['conversations'] });
      const previous = queryClient.getQueryData(['conversations']);
      queryClient.setQueryData(['conversations'], (old = []) =>
        old.map(c => c.id === id ? { ...c, ...data } : c)
      );
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(['conversations'], ctx.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });

  const deleteConversationMutation = useMutation({
    mutationFn: (id) => base44.entities.Conversation.delete(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      if (currentConversationId === id) {
        setCurrentConversationId(null);
        onChatClear?.();
      }
    },
  });

  const createNewConversation = useCallback(() => {
    const title = `Chat ${new Date().toLocaleDateString('sk-SK', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}`;
    createConversationMutation.mutate({ title, messages: [], ai_mode: 'technical', shared_with: [] });
  }, []);

  const loadConversation = useCallback((id) => {
    const conv = conversations.find(c => c.id === id);
    if (conv) {
      setCurrentConversationId(id);
      onConversationLoaded?.(conv);
    }
  }, [conversations, onConversationLoaded]);

  const saveConversation = useCallback((messages, aiMode) => {
    if (currentConversationId) {
      updateConversationMutation.mutate({
        id: currentConversationId,
        data: { messages: [...messages], ai_mode: aiMode },
      });
    }
  }, [currentConversationId]);

  const deleteConversation = useCallback((id) => deleteConversationMutation.mutate(id), []);

  return {
    conversations,
    refetchConversations,
    currentConversationId,
    createNewConversation,
    loadConversation,
    saveConversation,
    deleteConversation,
  };
}