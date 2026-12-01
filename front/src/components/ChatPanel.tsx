import { useState, useEffect, useRef } from 'react';
import { Send, Trash2 } from 'lucide-react';
import { Client } from '@stomp/stompjs';
import { chatService } from '../services/chatService';
import { useAuth } from '../contexts/AuthContext';
import type { ChatMessage } from '../types';

interface Props {
  roomCode: string;
  guestName?: string;
}

export default function ChatPanel({ roomCode, guestName }: Props) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const clientRef = useRef<Client | null>(null);

  useEffect(() => {
    chatService.getHistory(roomCode).then(setMessages);

    const client = chatService.createStompClient((msg) => {
      setMessages(prev => [...prev, msg]);
    }, roomCode);
    client.activate();
    clientRef.current = client;

    return () => { client.deactivate(); };
  }, [roomCode]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function sendMessage() {
    if (!input.trim() || sending || !clientRef.current?.connected) return;
    setSending(true);
    clientRef.current.publish({
      destination: '/app/chat.send',
      body: JSON.stringify({ roomCode, content: input.trim(), guestName }),
    });
    setInput('');
    setSending(false);
  }

  async function deleteMessage(id: string) {
    try {
      await chatService.deleteMessage(id);
      setMessages(prev => prev.map(m => m.id === id ? { ...m, content: '[mensagem excluída]' } : m));
    } catch { /* ignore */ }
  }

  function formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-surface)' }}>
      {/* Header */}
      <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', fontWeight: 600, fontSize: 14 }}>
        💬 Chat
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {messages.length === 0 && (
          <p style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', marginTop: 24 }}>
            Nenhuma mensagem ainda. Diga olá! 👋
          </p>
        )}
        {messages.map(msg => (
          <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {msg.type === 'SYSTEM' ? (
              <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)', padding: '4px 0' }}>
                {msg.content}
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <div className="avatar avatar-sm" style={{ marginTop: 2, flexShrink: 0 }}>
                  {(msg.senderName || '?')[0].toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 2 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: msg.senderId === user?.id ? 'var(--accent)' : 'var(--lilac)' }}>
                      {msg.senderName}
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{formatTime(msg.createdAt)}</span>
                    {msg.senderId === user?.id && msg.content !== '[mensagem excluída]' && (
                      <button
                        className="btn btn-ghost btn-icon"
                        style={{ padding: '2px 4px', marginLeft: 'auto', opacity: 0.5 }}
                        onClick={() => deleteMessage(msg.id)}
                        title="Excluir mensagem"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                  <p style={{ fontSize: 14, color: msg.content === '[mensagem excluída]' ? 'var(--text-muted)' : 'var(--text-primary)', wordBreak: 'break-word', fontStyle: msg.content === '[mensagem excluída]' ? 'italic' : 'normal' }}>
                    {msg.content}
                  </p>
                </div>
              </div>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', display: 'flex', gap: 8 }}>
        <input
          className="input"
          placeholder="Mensagem..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
          maxLength={2000}
          style={{ flex: 1 }}
        />
        <button
          className="btn btn-primary btn-icon"
          onClick={sendMessage}
          disabled={!input.trim() || sending}
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
