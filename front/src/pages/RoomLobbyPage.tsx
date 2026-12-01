import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Users, Mic, MicOff, Video, VideoOff, ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { roomService } from '../services/roomService';
import type { Room } from '../types';

export default function RoomLobbyPage() {
  const { code } = useParams<{ code: string }>();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [room, setRoom] = useState<Room | null>(null);
  const [guestName, setGuestName] = useState('');
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    if (!code) return;
    roomService.getInfo(code)
      .then(setRoom)
      .catch(() => setError('Sala não encontrada ou encerrada'))
      .finally(() => setLoading(false));
  }, [code]);

  async function handleJoin() {
    if (!code) return;
    if (!isAuthenticated && !guestName.trim()) {
      setError('Informe seu nome para entrar como visitante');
      return;
    }
    setError('');
    setJoining(true);
    try {
      await roomService.join(code, isAuthenticated ? undefined : guestName.trim());
      navigate(`/room/${code}`, { state: { micOn, camOn, guestName: isAuthenticated ? undefined : guestName.trim() } });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao entrar na sala');
    } finally {
      setJoining(false);
    }
  }

  if (loading) {
    return (
      <div className="page-center">
        <span className="spinner" style={{ width: 32, height: 32 }} />
      </div>
    );
  }

  if (error && !room) {
    return (
      <div className="page-center">
        <div style={{ textAlign: 'center' }}>
          <div className="alert alert-error" style={{ marginBottom: 20 }}>
            <AlertCircle size={16} /> {error}
          </div>
          <button className="btn btn-secondary" onClick={() => navigate('/')}>Voltar ao início</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-center">
      <div style={{ width: '100%', maxWidth: 480 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <span style={{ fontSize: 28, fontWeight: 800 }}><span className="gradient-text">Conecta</span></span>
        </div>

        <div className="card" style={{ padding: 32 }}>
          {/* Room info */}
          <div style={{ marginBottom: 28 }}>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>{room?.name}</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', fontSize: 14 }}>
              <Users size={15} />
              <span>{room?.participantCount} / {room?.maxParticipants} participantes</span>
            </div>
          </div>

          {/* Participants preview */}
          {room && room.participants.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 10 }}>Na sala agora:</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {room.participants.slice(0, 8).map(p => (
                  <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--bg-elevated)', padding: '4px 10px', borderRadius: 20, fontSize: 13 }}>
                    <div className="avatar avatar-sm" style={{ width: 22, height: 22, fontSize: 10 }}>
                      {p.displayName[0].toUpperCase()}
                    </div>
                    {p.displayName}
                  </div>
                ))}
                {room.participants.length > 8 && (
                  <span style={{ fontSize: 13, color: 'var(--text-muted)', alignSelf: 'center' }}>+{room.participants.length - 8}</span>
                )}
              </div>
            </div>
          )}

          {/* Guest name */}
          {!isAuthenticated && (
            <div className="field" style={{ marginBottom: 20 }}>
              <label>Seu nome (visitante)</label>
              <input
                className="input"
                placeholder="Como quer ser chamado?"
                value={guestName}
                onChange={e => setGuestName(e.target.value)}
                maxLength={50}
              />
            </div>
          )}

          {/* Device toggles */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
            <button
              className={`btn ${micOn ? 'btn-secondary' : 'btn-danger'}`}
              style={{ flex: 1 }}
              onClick={() => setMicOn(v => !v)}
            >
              {micOn ? <Mic size={16} /> : <MicOff size={16} />}
              {micOn ? 'Microfone ativo' : 'Microfone mudo'}
            </button>
            <button
              className={`btn ${camOn ? 'btn-secondary' : 'btn-ghost'}`}
              style={{ flex: 1 }}
              onClick={() => setCamOn(v => !v)}
            >
              {camOn ? <Video size={16} /> : <VideoOff size={16} />}
              {camOn ? 'Câmera ativa' : 'Câmera desligada'}
            </button>
          </div>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: 16 }}>
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <button
            className="btn btn-primary btn-lg"
            style={{ width: '100%' }}
            onClick={handleJoin}
            disabled={joining || (!isAuthenticated && !guestName.trim())}
          >
            {joining ? <span className="spinner" /> : <ArrowRight size={18} />}
            {joining ? 'Entrando...' : 'Entrar na sala'}
          </button>

          {isAuthenticated && (
            <p style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: 'var(--text-muted)' }}>
              Entrando como <strong style={{ color: 'var(--text-secondary)' }}>{user?.username}</strong>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
