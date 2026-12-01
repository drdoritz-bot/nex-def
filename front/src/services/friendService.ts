import api from './api';
import type { FriendDto } from '../types';

export const friendService = {
  async getFriends(): Promise<FriendDto[]> {
    const { data } = await api.get('/api/friends');
    return data.data;
  },
  async getPending(): Promise<FriendDto[]> {
    const { data } = await api.get('/api/friends/pending');
    return data.data;
  },
  async getSent(): Promise<FriendDto[]> {
    const { data } = await api.get('/api/friends/sent');
    return data.data;
  },
  async sendRequest(receiverId: string): Promise<FriendDto> {
    const { data } = await api.post(`/api/friends/request/${receiverId}`);
    return data.data;
  },
  async accept(friendshipId: string): Promise<FriendDto> {
    const { data } = await api.patch(`/api/friends/${friendshipId}/accept`);
    return data.data;
  },
  async decline(friendshipId: string): Promise<void> {
    await api.patch(`/api/friends/${friendshipId}/decline`);
  },
  async remove(friendshipId: string): Promise<void> {
    await api.delete(`/api/friends/${friendshipId}`);
  },
};
