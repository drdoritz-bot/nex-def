import api from './api';
import type { ChatMessage } from '../types';
import { Client } from '@stomp/stompjs';

export const chatService = {
  async getHistory(roomCode: string, page = 0): Promise<ChatMessage[]> {
    const { data } = await api.get(`/api/chat/rooms/${roomCode}/history?page=${page}`);
    return data.data;
  },

  async deleteMessage(id: string): Promise<void> {
    await api.delete(`/api/chat/messages/${id}`);
  },

  createStompClient(onMessage: (msg: ChatMessage) => void, roomCode: string): Client {
    const token = localStorage.getItem('accessToken');
    const wsBase = window.location.origin.replace('http', 'ws');
    const client = new Client({
      brokerURL: wsBase + '/ws/websocket',
      connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
      reconnectDelay: 3000,
      onConnect: () => {
        client.subscribe(`/topic/room/${roomCode}`, (frame) => {
          const msg: ChatMessage = JSON.parse(frame.body);
          onMessage(msg);
        });
      },
    });
    return client;
  },
};
