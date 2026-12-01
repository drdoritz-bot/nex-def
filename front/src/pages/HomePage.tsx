import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Hash, LogOut, User, Users, MessageSquare, Bell, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { roomService } from '../services/roomService';
import { notificationService } from '../services/notificationService';

export default function HomePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [roomName, setRoomName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState<'create' | 'join' | null>(null);
  const [unreadNotifs, setUnreadNotifs] = useState(0);

  useEffect(() => {
    notificationService.getUnreadCount().then(setUnreadNotifs).catch(() => {});
  }, []);

  async function handleCreate() {
    if (!roomName.trim()) return;
    setError('');
    setLoading('create');
    try {
      const room = await roomService.create(roomName.trim());
      navigate(`/room/${room.code}/lobby`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao criar sala');
    } finally {
      setLoading(null);
    }
  }

  function handleJoin() {
    if (!joinCode.trim()) return;
    navigate(`/room/${joinCode.trim().toUpperCase()}/lobby`);
  }

  return (
    <div style={{ minHeight: '100vh', background: 'radial-gradient(ellipse at 50% 0%, rgba(108,99,255,0.06) 0%, transparent 60%)' }}>
      {/* Navbar */}
      <nav style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 32px', borderBottom: '1px solid var(--border)', background: 'var(--bg-surface)',
      }}>
        <span style={{ fontSize: 22, fontWeight: 800, letterSpacing: -0.5 }}>
          <span className="gradient-text">Conecta</span>
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/friends')}>
            <Users size={16} /> Amigos
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/dm')}>
            <MessageSquare size={16} /> Mensagens
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/notifications')} style={{ position: 'relative' }}>
            <Bell size={16} />
            {unreadNotifs > 0 && (
              <span style={{
                position: 'absolute', top: 2, right: 2,
                background: 'var(--danger)', color: '#fff',
                borderRadius: '50%', width: 16, height: 16,
                fontSize: 10, fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>{unreadNotifs > 9 ? '9+' : unreadNotifs}</span>
            )}
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/profile')}>
            <User size={16} /> {user?.username}
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => { logout(); navigate('/login'); }}>
            <LogOut size={16} />
          </button>
        </div>
      </nav>

      {/* Content */}
      <div style={{ maxWidth: 640, margin: '0 auto', padding: '60px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h1 style={{ fontSize: 36, fontWeight: 800, letterSpacing: -1, marginBottom: 12 }}>
            Olá, <span className="gradient-text">{user?.username}</span> 👋
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 16 }}>
            Crie uma sala ou entre em uma existente para começar
          </p>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 24 }}>
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Create room */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 'var(--radius)', background: 'var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Plus size={18} color="var(--accent)" />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 600 }}>Nova sala</h3>
            </div>
            <input
              className="input"
              placeholder="Nome da sala"
              value={roomName}
              onChange={e => setRoomName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCreate()}
              maxLength={100}
            />
            <button className="btn btn-primary" onClick={handleCreate} disabled={!roomName.trim() || loading === 'create'}>
              {loading === 'create' ? <span className="spinner" /> : <Plus size={16} />}
              Criar sala
            </button>
          </div>

          {/* Join room */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 'var(--radius)', background: 'var(--blue-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Hash size={18} color="var(--blue)" />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 600 }}>Entrar em sala</h3>
            </div>
            <input
              className="input"
              placeholder="Código da sala"
              value={joinCode}
              onChange={e => setJoinCode(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && handleJoin()}
              maxLength={10}
              style={{ textTransform: 'uppercase', letterSpacing: 2 }}
            />
            <button className="btn btn-secondary" onClick={handleJoin} disabled={!joinCode.trim()}>
              <Hash size={16} /> Entrar
            </button>
          </div>
        </div>

        <p style={{ textAlign: 'center', marginTop: 32, fontSize: 13, color: 'var(--text-muted)' }}>
          Salas são temporárias e encerram automaticamente quando todos saem
        </p>
      </div>
    </div>
  );
}
