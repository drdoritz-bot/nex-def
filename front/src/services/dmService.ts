import api from './api';
import type { ConversationDto, DirectMessageDto } from '../types';

export const dmService = {
  async getConversations(): Promise<ConversationDto[]> {
    const { data } = await api.get('/api/dm/conversations');
    return data.data;
  },
  async getHistory(conversationId: string, page = 0): Promise<DirectMessageDto[]> {
    const { data } = await api.get(`/api/dm/conversations/${conversationId}/messages?page=${page}`);
    return data.data;
  },
  async send(receiverId: string, content: string): Promise<DirectMessageDto> {
    const { data } = await api.post(`/api/dm/send/${receiverId}`, { content });
    return data.data;
  },
  async markRead(conversationId: string): Promise<void> {
    await api.patch(`/api/dm/conversations/${conversationId}/read`);
  },
  async deleteMessage(messageId: string): Promise<void> {
    await api.delete(`/api/dm/messages/${messageId}`);
  },
};
