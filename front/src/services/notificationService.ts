import api from './api';
import type { NotificationDto } from '../types';

export const notificationService = {
  async getAll(): Promise<NotificationDto[]> {
    const { data } = await api.get('/api/notifications');
    return data.data;
  },
  async getUnreadCount(): Promise<number> {
    const { data } = await api.get('/api/notifications/unread-count');
    return data.data;
  },
  async markAllRead(): Promise<void> {
    await api.patch('/api/notifications/read-all');
  },
  async markRead(id: string): Promise<void> {
    await api.patch(`/api/notifications/${id}/read`);
  },
};
