import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useTracks,
  useParticipants,
  TrackRefContext,
  VideoTrack,
  useTrackToggle,
  useMediaDeviceSelect,
} from '@livekit/components-react';
import { Track } from 'livekit-client';
import {
  Mic, MicOff, Video, VideoOff, Monitor, MonitorOff,
  PhoneOff, Copy, Check, MessageSquare, Users,
  Settings, ChevronDown,
} from 'lucide-react';
import { roomService } from '../services/roomService';
import { useAuth } from '../contexts/AuthContext';
import ChatPanel from '../components/ChatPanel';

// ── Persistent settings ──────────────────────────────────────────────
function loadSettings() {
  try { return JSON.parse(localStorage.getItem('conecta_room_settings') || '{}'); } catch { return {}; }
}
function saveSettings(s: object) {
  localStorage.setItem('conecta_room_settings', JSON.stringify(s));
}

// ── Device selector dropdown ─────────────────────────────────────────
function DeviceSelector({ kind, label }: { kind: MediaDeviceKind; label: string }) {
  const { devices, activeDeviceId, setActiveMediaDevice } = useMediaDeviceSelect({ kind });
  const [open, setOpen] = useState(false);
  const active = devices.find(d => d.deviceId === activeDeviceId);

  return (
    <div style={{ position: 'relative' }}>
      <button
        className="btn btn-ghost btn-sm"
        style={{ fontSize: 12, gap: 4, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
        onClick={() => setOpen(v => !v)}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{active?.label || label}</span>
        <ChevronDown size={12} />
      </button>
      {open && (
        <div style={{
          position: 'absolute', bottom: '110%', left: 0, minWidth: 240,
          background: 'var(--bg-elevated)', border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius)', padding: 6, zIndex: 100,
          boxShadow: 'var(--shadow-lg)',
        }}>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', padding: '4px 8px', marginBottom: 4 }}>{label}</p>
          {devices.map(d => (
            <button
              key={d.deviceId}
              className="btn btn-ghost btn-sm"
              style={{ width: '100%', justifyContent: 'flex-start', fontSize: 13, padding: '6px 10px', color: d.deviceId === activeDeviceId ? 'var(--accent)' : 'var(--text-primary)' }}
              onClick={() => { setActiveMediaDevice(d.deviceId); saveSettings({ ...loadSettings(), [kind]: d.deviceId }); setOpen(false); }}
            >
              {d.deviceId === activeDeviceId && <Check size={12} style={{ marginRight: 6 }} />}
              {d.label || 'Dispositivo ' + d.deviceId.slice(0, 8)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Speaking indicator ────────────────────────────────────────────────
function SpeakingRing({ speaking }: { speaking: boolean }) {
  return (
    <div style={{
      position: 'absolute', inset: 0, borderRadius: '50%',
      border: `3px solid ${speaking ? 'var(--success)' : 'transparent'}`,
      transition: 'border-color 0.15s ease',
      pointerEvents: 'none',
    }} />
  );
}

// ── Single participant tile ───────────────────────────────────────────
function ParticipantTile({ participant }: { participant: any }) {
  const videoTracks = useTracks([Track.Source.Camera, Track.Source.ScreenShare]);
  const hasVideo = videoTracks.some(t => t.publication?.isSubscribed && !t.publication?.isMuted);
  const screenTrack = videoTracks.find(t => t.source === Track.Source.ScreenShare);
  const cameraTrack = videoTracks.find(t => t.source === Track.Source.Camera);
  const activeTrack = screenTrack || cameraTrack;

  return (
    <div style={{
      position: 'relative', borderRadius: 'var(--radius-lg)',
      background: 'var(--bg-elevated)', overflow: 'hidden',
      aspectRatio: '16/9', display: 'flex', alignItems: 'center', justifyContent: 'center',
      border: participant.isSpeaking ? '2px solid var(--success)' : '2px solid transparent',
      transition: 'border-color 0.15s ease',
    }}>
      {hasVideo && activeTrack ? (
        <TrackRefContext.Provider value={activeTrack}>
          <VideoTrack style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </TrackRefContext.Provider>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <div style={{
            position: 'relative', width: 64, height: 64, borderRadius: '50%',
            background: 'var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24, fontWeight: 700, color: 'var(--accent)',
          }}>
            {participant.name?.[0]?.toUpperCase() || '?'}
            <SpeakingRing speaking={participant.isSpeaking} />
          </div>
        </div>
      )}

      {/* Name tag */}
      <div style={{
        position: 'absolute', bottom: 8, left: 8,
        background: 'rgba(0,0,0,0.6)', borderRadius: 6,
        padding: '3px 8px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6,
      }}>
        {participant.isMicrophoneEnabled ? <Mic size={11} color="var(--success)" /> : <MicOff size={11} color="var(--danger)" />}
        {participant.name || 'Participante'}
        {screenTrack && <Monitor size={11} color="var(--accent)" />}
      </div>
    </div>
  );
}

// ── Video grid ────────────────────────────────────────────────────────
function VideoGrid() {
  const participants = useParticipants();
  const count = participants.length;
  const cols = count <= 1 ? 1 : count <= 4 ? 2 : count <= 9 ? 3 : 4;

  return (
    <div style={{
      flex: 1, padding: 16, overflow: 'auto',
      display: 'grid',
      gridTemplateColumns: `repeat(${cols}, 1fr)`,
      gap: 12, alignContent: 'start',
    }}>
      {participants.map(p => <ParticipantTile key={p.identity} participant={p} />)}
      {count === 0 && (
        <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
          <Users size={48} style={{ marginBottom: 12, opacity: 0.3 }} />
          <p>Aguardando participantes...</p>
        </div>
      )}
    </div>
  );
}

// ── Control bar ───────────────────────────────────────────────────────
function ControlBar({ onLeave, onToggleChat, chatOpen, roomCode }:
  { onLeave: () => void; onToggleChat: () => void; chatOpen: boolean; roomCode: string }) {

  const { toggle: toggleMic, enabled: micEnabled } = useTrackToggle({ source: Track.Source.Microphone });
  const { toggle: toggleCam, enabled: camEnabled } = useTrackToggle({ source: Track.Source.Camera });
  const { toggle: toggleScreen, enabled: screenEnabled } = useTrackToggle({ source: Track.Source.ScreenShare });
  const [copied, setCopied] = useState(false);
  const [showDevices, setShowDevices] = useState(false);

  function copyCode() {
    navigator.clipboard.writeText(roomCode);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  }
  function copyLink() {
    navigator.clipboard.writeText(`${window.location.origin}/room/${roomCode}/lobby`);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div style={{
      background: 'var(--bg-surface)', borderTop: '1px solid var(--border)',
      padding: '0 20px', height: 72, display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', flexShrink: 0, gap: 12,
    }}>
      {/* Left — room info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 200 }}>
        <div>
          <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Sala ativa</p>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace', letterSpacing: 2 }}>{roomCode}</p>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          <button className="btn btn-ghost btn-icon" title="Copiar código" onClick={copyCode} style={{ padding: 6 }}>
            {copied ? <Check size={14} color="var(--success)" /> : <Copy size={14} />}
          </button>
          <button className="btn btn-ghost btn-icon" title="Copiar link de convite" onClick={copyLink} style={{ padding: 6, fontSize: 11 }}>
            🔗
          </button>
        </div>
      </div>

      {/* Center — main controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {/* Mic */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <button
            onClick={() => toggleMic()}
            style={{
              width: 48, height: 48, borderRadius: '50%', border: 'none', cursor: 'pointer',
              background: micEnabled ? 'var(--bg-elevated)' : 'var(--danger)',
              color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all var(--transition)',
            }}
            title={micEnabled ? 'Desativar microfone' : 'Ativar microfone'}
          >
            {micEnabled ? <Mic size={20} /> : <MicOff size={20} />}
          </button>
          <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Mic</span>
        </div>

        {/* Camera */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <button
            onClick={() => toggleCam()}
            style={{
              width: 48, height: 48, borderRadius: '50%', border: 'none', cursor: 'pointer',
              background: camEnabled ? 'var(--bg-elevated)' : 'var(--bg-elevated)',
              color: camEnabled ? '#fff' : 'var(--text-muted)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all var(--transition)',
              outline: camEnabled ? '2px solid var(--accent)' : 'none',
            }}
            title={camEnabled ? 'Desativar câmera' : 'Ativar câmera'}
          >
            {camEnabled ? <Video size={20} /> : <VideoOff size={20} />}
          </button>
          <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Câmera</span>
        </div>

        {/* Screen share */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <button
            onClick={() => toggleScreen()}
            style={{
              width: 48, height: 48, borderRadius: '50%', border: 'none', cursor: 'pointer',
              background: screenEnabled ? 'var(--accent)' : 'var(--bg-elevated)',
              color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all var(--transition)',
            }}
            title={screenEnabled ? 'Parar compartilhamento' : 'Compartilhar tela'}
          >
            {screenEnabled ? <MonitorOff size={20} /> : <Monitor size={20} />}
          </button>
          <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Tela</span>
        </div>

        {/* Divider */}
        <div style={{ width: 1, height: 36, background: 'var(--border)', margin: '0 4px' }} />

        {/* Leave */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <button
            onClick={onLeave}
            style={{
              width: 48, height: 48, borderRadius: '50%', border: 'none', cursor: 'pointer',
              background: 'var(--danger)', color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all var(--transition)',
            }}
            title="Sair da sala"
          >
            <PhoneOff size={20} />
          </button>
          <span style={{ fontSize: 10, color: 'var(--danger)' }}>Sair</span>
        </div>
      </div>

      {/* Right — secondary controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 200, justifyContent: 'flex-end' }}>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => setShowDevices(v => !v)}
          style={{ position: 'relative' }}
          title="Configurações de áudio/vídeo"
        >
          <Settings size={16} />
          {showDevices && (
            <div style={{
              position: 'absolute', bottom: '110%', right: 0, minWidth: 280,
              background: 'var(--bg-elevated)', border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-lg)', padding: 16, zIndex: 100,
              boxShadow: 'var(--shadow-lg)', display: 'flex', flexDirection: 'column', gap: 12,
            }} onClick={e => e.stopPropagation()}>
              <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>⚙️ Dispositivos</p>
              <div>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>🎤 Microfone</p>
                <DeviceSelector kind="audioinput" label="Selecionar microfone" />
              </div>
              <div>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>🔊 Saída de áudio</p>
                <DeviceSelector kind="audiooutput" label="Selecionar saída" />
              </div>
              <div>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>📷 Câmera</p>
                <DeviceSelector kind="videoinput" label="Selecionar câmera" />
              </div>
            </div>
          )}
        </button>

        <button
          className={`btn btn-sm ${chatOpen ? 'btn-primary' : 'btn-ghost'}`}
          onClick={onToggleChat}
          title="Chat"
        >
          <MessageSquare size={16} />
          Chat
        </button>
      </div>
    </div>
  );
}

// ── Inner room (needs LiveKit context) ────────────────────────────────
function RoomInner({ code, guestName, onLeave }: { code: string; guestName?: string; onLeave: () => void }) {
  const [chatOpen, setChatOpen] = useState(true);
  const participants = useParticipants();

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <RoomAudioRenderer />

      {/* Top bar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '10px 20px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 20, fontWeight: 800 }}><span className="gradient-text">Conecta</span></span>
          <div style={{ width: 1, height: 20, background: 'var(--border)' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--success)', animation: 'pulse 2s infinite' }} />
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              {participants.length} participante{participants.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <VideoGrid />
        {chatOpen && (
          <div style={{ width: 300, borderLeft: '1px solid var(--border)', flexShrink: 0 }}>
            <ChatPanel roomCode={code} guestName={guestName} />
          </div>
        )}
      </div>

      <ControlBar
        onLeave={onLeave}
        onToggleChat={() => setChatOpen(v => !v)}
        chatOpen={chatOpen}
        roomCode={code}
      />
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────
export default function RoomPage() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const state = location.state as { micOn?: boolean; camOn?: boolean; guestName?: string } | null;
  const guestName = state?.guestName;
  const displayName = user?.username || guestName || 'Visitante';

  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const livekitUrl = import.meta.env.VITE_LIVEKIT_URL || 'ws://localhost:7880';

  useEffect(() => {
    if (!code) return;
    roomService.getLiveKitToken(code, displayName)
      .then(setToken)
      .catch(() => setError('Não foi possível conectar à sala'))
      .finally(() => setLoading(false));
  }, [code, displayName]);

  const handleLeave = useCallback(async () => {
    if (code) { try { await roomService.leave(code); } catch { } }
    navigate('/');
  }, [code, navigate]);

  if (loading) return (
    <div className="page-center">
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <span className="spinner" style={{ width: 40, height: 40 }} />
        <p style={{ color: 'var(--text-secondary)' }}>Conectando à sala...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="page-center">
      <div style={{ textAlign: 'center' }}>
        <div className="alert alert-error" style={{ marginBottom: 20 }}>{error}</div>
        <button className="btn btn-secondary" onClick={() => navigate('/')}>Voltar</button>
      </div>
    </div>
  );

  return (
    <>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
      <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-base)' }}>
        {token && (
          <LiveKitRoom
            token={token}
            serverUrl={livekitUrl}
            connect={true}
            audio={state?.micOn ?? true}
            video={state?.camOn ?? false}
            onDisconnected={handleLeave}
            style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
          >
            <RoomInner code={code!} guestName={guestName} onLeave={handleLeave} />
          </LiveKitRoom>
        )}
      </div>
    </>
  );
}
