import api from './api';
import type { Room } from '../types';

export const roomService = {
  async create(name: string): Promise<Room> {
    const { data } = await api.post('/api/rooms', { name });
    return data.data;
  },

  async getInfo(code: string): Promise<Room> {
    const { data } = await api.get(`/api/rooms/${code}/info`);
    return data.data;
  },

  async join(code: string, guestName?: string): Promise<Room> {
    const params = guestName ? `?guestName=${encodeURIComponent(guestName)}` : '';
    const { data } = await api.post(`/api/rooms/${code}/join${params}`);
    return data.data;
  },

  async leave(code: string): Promise<void> {
    await api.post(`/api/rooms/${code}/leave`);
  },

  async close(code: string): Promise<void> {
    await api.delete(`/api/rooms/${code}`);
  },

  async getLiveKitToken(roomCode: string, displayName?: string): Promise<string> {
    const params = new URLSearchParams({ roomCode });
    if (displayName) params.append('displayName', displayName);
    const { data } = await api.get(`/api/livekit/token?${params}`);
    return data.data;
  },
};
