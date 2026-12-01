import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Send, Trash2 } from 'lucide-react';
import { Client } from '@stomp/stompjs';
import { dmService } from '../services/dmService';
import { useAuth } from '../contexts/AuthContext';
import type { ConversationDto, DirectMessageDto } from '../types';

export default function DirectMessagesPage() {
  const { userId: targetId } = useParams<{ userId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [conversations, setConversations] = useState<ConversationDto[]>([]);
  const [activeConv, setActiveConv] = useState<ConversationDto | null>(null);
  const [messages, setMessages] = useState<DirectMessageDto[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);
  const clientRef = useRef<Client | null>(null);

  useEffect(() => {
    dmService.getConversations().then(c => {
      setConversations(c);
      if (targetId) {
        const found = c.find(cv => cv.otherUserId === targetId);
        if (found) openConversation(found);
      }
      setLoading(false);
    });

    // WebSocket for incoming DMs
    const token = localStorage.getItem('accessToken');
    const baseUrl = window.location.origin.replace('http', 'ws');
    const client = new Client({
      brokerURL: baseUrl + '/ws/websocket',
      connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
      reconnectDelay: 3000,
      onConnect: () => {
        client.subscribe(`/user/${user?.id}/queue/dm`, (frame) => {
          const msg: DirectMessageDto = JSON.parse(frame.body);
          setMessages(prev => [...prev, msg]);
          setConversations(prev => prev.map(c =>
            c.id === msg.conversationId ? { ...c, lastMessage: msg.content, unreadCount: c.unreadCount + 1 } : c
          ));
        });
      },
    });
    client.activate();
    clientRef.current = client;
    return () => { client.deactivate(); };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function openConversation(conv: ConversationDto) {
    setActiveConv(conv);
    const msgs = await dmService.getHistory(conv.id);
    setMessages(msgs);
    if (conv.unreadCount > 0) {
      await dmService.markRead(conv.id);
      setConversations(prev => prev.map(c => c.id === conv.id ? { ...c, unreadCount: 0 } : c));
    }
  }

  async function sendMessage() {
    if (!input.trim() || !activeConv) return;
    try {
      const msg = await dmService.send(activeConv.otherUserId, input.trim());
      setMessages(prev => [...prev, msg]);
      setInput('');
    } catch { /* ignore */ }
  }

  async function deleteMsg(id: string) {
    await dmService.deleteMessage(id);
    setMessages(prev => prev.map(m => m.id === id ? { ...m, content: '[mensagem excluída]' } : m));
  }

  function formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '14px 24px', borderBottom: '1px solid var(--border)', background: 'var(--bg-surface)', display: 'flex', alignItems: 'center', gap: 12 }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/')}><ArrowLeft size={16} /></button>
        <span style={{ fontWeight: 700, fontSize: 18 }}><span className="gradient-text">Mensagens</span></span>
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Sidebar */}
        <div style={{ width: 280, borderRight: '1px solid var(--border)', background: 'var(--bg-surface)', overflowY: 'auto' }}>
          {loading ? (
            <div style={{ padding: 24, textAlign: 'center' }}><span className="spinner" /></div>
          ) : conversations.length === 0 ? (
            <p style={{ padding: 24, color: 'var(--text-muted)', fontSize: 13 }}>Nenhuma conversa ainda</p>
          ) : conversations.map(c => (
            <div key={c.id} onClick={() => openConversation(c)}
              style={{ padding: '14px 16px', cursor: 'pointer', borderBottom: '1px solid var(--border)', background: activeConv?.id === c.id ? 'var(--bg-hover)' : 'transparent', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="avatar avatar-md">{c.otherUsername[0].toUpperCase()}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{c.otherUsername}</span>
                  {c.unreadCount > 0 && (
                    <span style={{ background: 'var(--accent)', color: '#fff', borderRadius: 10, padding: '1px 7px', fontSize: 11, fontWeight: 700 }}>{c.unreadCount}</span>
                  )}
                </div>
                {c.lastMessage && <p style={{ fontSize: 12, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.lastMessage}</p>}
              </div>
            </div>
          ))}
        </div>

        {/* Chat area */}
        {activeConv ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', fontWeight: 600 }}>
              {activeConv.otherUsername}
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {messages.map(m => {
                const isMine = m.senderId === user?.id;
                return (
                  <div key={m.id} style={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start', gap: 8, alignItems: 'flex-end' }}>
                    {!isMine && <div className="avatar avatar-sm">{m.senderName[0].toUpperCase()}</div>}
                    <div style={{ maxWidth: '70%' }}>
                      <div style={{ background: isMine ? 'var(--accent)' : 'var(--bg-elevated)', padding: '10px 14px', borderRadius: isMine ? '16px 16px 4px 16px' : '16px 16px 16px 4px', fontSize: 14, color: isMine ? '#fff' : 'var(--text-primary)', fontStyle: m.content === '[mensagem excluída]' ? 'italic' : 'normal', opacity: m.content === '[mensagem excluída]' ? 0.6 : 1 }}>
                        {m.content}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3, justifyContent: isMine ? 'flex-end' : 'flex-start' }}>
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{formatTime(m.createdAt)}</span>
                        {isMine && m.content !== '[mensagem excluída]' && (
                          <button className="btn btn-ghost btn-icon" style={{ padding: '1px 3px', opacity: 0.5 }} onClick={() => deleteMsg(m.id)}>
                            <Trash2 size={11} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>
            <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border)', display: 'flex', gap: 8 }}>
              <input className="input" placeholder="Mensagem..." value={input}
                onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMessage()} style={{ flex: 1 }} />
              <button className="btn btn-primary btn-icon" onClick={sendMessage} disabled={!input.trim()}>
                <Send size={16} />
              </button>
            </div>
          </div>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
            Selecione uma conversa para começar
          </div>
        )}
      </div>
    </div>
  );
}
