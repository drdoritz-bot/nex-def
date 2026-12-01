import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, Check } from 'lucide-react';
import { notificationService } from '../services/notificationService';
import type { NotificationDto } from '../types';

const typeIcon: Record<string, string> = {
  FRIEND_REQUEST: '👤', FRIEND_ACCEPTED: '🤝', PRIVATE_MESSAGE: '💬',
  ROOM_INVITE: '🚪', MENTION: '@', SYSTEM: '🔔',
};

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<NotificationDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    notificationService.getAll().then(n => { setNotifications(n); setLoading(false); });
  }, []);

  async function markAll() {
    await notificationService.markAllRead();
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }

  async function markOne(id: string) {
    await notificationService.markRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }

  const unread = notifications.filter(n => !n.read).length;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', padding: 24 }}>
      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/')} style={{ marginBottom: 24 }}>
          <ArrowLeft size={16} /> Voltar
        </button>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <h1 style={{ fontSize: 26, fontWeight: 700 }}>
            Notificações{' '}
            {unread > 0 && (
              <span style={{ fontSize: 16, background: 'var(--accent)', color: '#fff', borderRadius: 12, padding: '2px 10px', marginLeft: 8 }}>
                {unread}
              </span>
            )}
          </h1>
          {unread > 0 && (
            <button className="btn btn-secondary btn-sm" onClick={markAll}>
              <Check size={14} /> Marcar todas como lidas
            </button>
          )}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}><span className="spinner" /></div>
        ) : notifications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
            <Bell size={40} style={{ marginBottom: 12, opacity: 0.3 }} />
            <p>Nenhuma notificação</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {notifications.map(n => (
              <div
                key={n.id}
                onClick={() => !n.read && markOne(n.id)}
                style={{
                  padding: '14px 18px',
                  background: n.read ? 'var(--bg-surface)' : 'var(--bg-elevated)',
                  border: `1px solid ${n.read ? 'var(--border)' : 'var(--border-light)'}`,
                  borderRadius: 'var(--radius)',
                  cursor: n.read ? 'default' : 'pointer',
                  display: 'flex', alignItems: 'flex-start', gap: 14,
                  transition: 'background var(--transition)',
                }}
              >
                <span style={{ fontSize: 20, flexShrink: 0 }}>{typeIcon[n.type] || '🔔'}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 14, color: n.read ? 'var(--text-secondary)' : 'var(--text-primary)' }}>{n.content}</p>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                    {new Date(n.createdAt).toLocaleString('pt-BR')}
                  </p>
                </div>
                {!n.read && (
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0, marginTop: 4 }} />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
