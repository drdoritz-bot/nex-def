import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus, Check, X, Trash2, MessageSquare, Search, Users } from 'lucide-react';
import { friendService } from '../services/friendService';
import type { FriendDto } from '../types';

type Tab = 'friends' | 'pending' | 'sent';

export default function FriendsPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('friends');
  const [friends, setFriends] = useState<FriendDto[]>([]);
  const [pending, setPending] = useState<FriendDto[]>([]);
  const [sent, setSent] = useState<FriendDto[]>([]);
  const [searchId, setSearchId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  useEffect(() => { loadAll(); }, []);

  async function loadAll() {
    setLoading(true);
    try {
      const [f, p, s] = await Promise.all([
        friendService.getFriends(),
        friendService.getPending(),
        friendService.getSent(),
      ]);
      setFriends(f); setPending(p); setSent(s);
    } catch { setError('Erro ao carregar amigos'); }
    finally { setLoading(false); }
  }

  async function sendRequest() {
    if (!searchId.trim()) return;
    setError(''); setActionMsg('');
    try {
      await friendService.sendRequest(searchId.trim());
      setActionMsg('Solicitação enviada!');
      setSearchId('');
      loadAll();
    } catch (e: any) { setError(e.response?.data?.message || 'Erro ao enviar solicitação'); }
  }

  async function accept(id: string) {
    try { await friendService.accept(id); loadAll(); }
    catch (e: any) { setError(e.response?.data?.message || 'Erro'); }
  }

  async function decline(id: string) {
    try { await friendService.decline(id); loadAll(); }
    catch (e: any) { setError(e.response?.data?.message || 'Erro'); }
  }

  async function remove(id: string) {
    if (!confirm('Remover amigo?')) return;
    try { await friendService.remove(id); loadAll(); }
    catch (e: any) { setError(e.response?.data?.message || 'Erro'); }
  }

  const statusColor: Record<string, string> = { ONLINE: '#10b981', AWAY: '#f59e0b', BUSY: '#ef4444', OFFLINE: '#4a5568' };

  const tabData = { friends, pending, sent };
  const current = tabData[tab];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', padding: 24 }}>
      <div style={{ maxWidth: 680, margin: '0 auto' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/')} style={{ marginBottom: 24 }}>
          <ArrowLeft size={16} /> Voltar
        </button>

        <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 24 }}>Amigos</h1>

        {/* Add friend */}
        <div className="card" style={{ marginBottom: 20 }}>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 10 }}>Adicionar por ID de usuário</p>
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="input" placeholder="Cole o ID do usuário aqui" value={searchId}
              onChange={e => setSearchId(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendRequest()} style={{ flex: 1 }} />
            <button className="btn btn-primary" onClick={sendRequest} disabled={!searchId.trim()}>
              <UserPlus size={16} /> Adicionar
            </button>
          </div>
          {actionMsg && <p style={{ color: 'var(--success)', fontSize: 13, marginTop: 8 }}>{actionMsg}</p>}
          {error && <p style={{ color: 'var(--danger)', fontSize: 13, marginTop: 8 }}>{error}</p>}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 16, background: 'var(--bg-surface)', padding: 4, borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
          {(['friends', 'pending', 'sent'] as Tab[]).map(t => (
            <button key={t} className={`btn btn-sm ${tab === t ? 'btn-primary' : 'btn-ghost'}`}
              style={{ flex: 1 }} onClick={() => setTab(t)}>
              {t === 'friends' && <><Users size={14} /> Amigos ({friends.length})</>}
              {t === 'pending' && <><Check size={14} /> Recebidas ({pending.length})</>}
              {t === 'sent' && <><Search size={14} /> Enviadas ({sent.length})</>}
            </button>
          ))}
        </div>

        {/* List */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}><span className="spinner" /></div>
        ) : current.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 14 }}>
            {tab === 'friends' && 'Nenhum amigo ainda. Adicione alguém!'}
            {tab === 'pending' && 'Nenhuma solicitação pendente'}
            {tab === 'sent' && 'Nenhuma solicitação enviada'}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {current.map(f => (
              <div key={f.friendshipId} className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ position: 'relative' }}>
                  <div className="avatar avatar-md">{f.username[0].toUpperCase()}</div>
                  <div className="status-dot" style={{ position: 'absolute', bottom: 0, right: 0, background: statusColor[f.status] }} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, fontSize: 15 }}>{f.username}</p>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{f.status.toLowerCase()}</p>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {tab === 'friends' && (
                    <>
                      <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/dm/${f.userId}`)}>
                        <MessageSquare size={14} /> Mensagem
                      </button>
                      <button className="btn btn-ghost btn-sm" onClick={() => remove(f.friendshipId)}>
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                  {tab === 'pending' && (
                    <>
                      <button className="btn btn-primary btn-sm" onClick={() => accept(f.friendshipId)}>
                        <Check size={14} /> Aceitar
                      </button>
                      <button className="btn btn-ghost btn-sm" onClick={() => decline(f.friendshipId)}>
                        <X size={14} /> Recusar
                      </button>
                    </>
                  )}
                  {tab === 'sent' && (
                    <span style={{ fontSize: 12, color: 'var(--text-muted)', padding: '4px 10px' }}>Aguardando...</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
