import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Lock, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

export default function ProfilePage() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: user?.username || '', bio: user?.bio || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [profileMsg, setProfileMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [pwMsg, setPwMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  async function handleProfileSave(e: FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const { data } = await api.patch('/api/users/me', { username: form.username, bio: form.bio });
      updateUser(data.data);
      setProfileMsg({ type: 'success', text: 'Perfil atualizado com sucesso!' });
    } catch (err: any) {
      setProfileMsg({ type: 'error', text: err.response?.data?.message || 'Erro ao salvar perfil' });
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordChange(e: FormEvent) {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirm) {
      setPwMsg({ type: 'error', text: 'As senhas não coincidem' });
      return;
    }
    setSavingPw(true);
    setPwMsg(null);
    try {
      await api.post('/api/users/me/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwMsg({ type: 'success', text: 'Senha alterada com sucesso!' });
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err: any) {
      setPwMsg({ type: 'error', text: err.response?.data?.message || 'Erro ao alterar senha' });
    } finally {
      setSavingPw(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', padding: '24px' }}>
      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/')} style={{ marginBottom: 24 }}>
          <ArrowLeft size={16} /> Voltar
        </button>

        <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 32 }}>Meu Perfil</h1>

        {/* Avatar + info */}
        <div className="card" style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 20 }}>
          <div className="avatar avatar-lg" style={{ width: 64, height: 64, fontSize: 24 }}>
            {user?.username?.[0]?.toUpperCase()}
          </div>
          <div>
            <p style={{ fontWeight: 600, fontSize: 18 }}>{user?.username}</p>
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{user?.email}</p>
            <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 4 }}>
              Membro desde {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('pt-BR') : '—'}
            </p>
          </div>
        </div>

        {/* Edit profile */}
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Editar perfil</h3>
          {profileMsg && (
            <div className={`alert alert-${profileMsg.type}`} style={{ marginBottom: 16 }}>
              {profileMsg.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
              {profileMsg.text}
            </div>
          )}
          <form onSubmit={handleProfileSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="field">
              <label>Nome de usuário</label>
              <input className="input" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} minLength={3} maxLength={50} required />
            </div>
            <div className="field">
              <label>Bio</label>
              <textarea className="input" value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} maxLength={500} rows={3} style={{ resize: 'vertical' }} />
            </div>
            <button className="btn btn-primary" type="submit" disabled={savingProfile} style={{ alignSelf: 'flex-start' }}>
              {savingProfile ? <span className="spinner" /> : <Save size={16} />}
              Salvar
            </button>
          </form>
        </div>

        {/* Change password */}
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Alterar senha</h3>
          {pwMsg && (
            <div className={`alert alert-${pwMsg.type}`} style={{ marginBottom: 16 }}>
              {pwMsg.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
              {pwMsg.text}
            </div>
          )}
          <form onSubmit={handlePasswordChange} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {(['currentPassword', 'newPassword', 'confirm'] as const).map((field, i) => (
              <div className="field" key={field}>
                <label>{['Senha atual', 'Nova senha', 'Confirmar nova senha'][i]}</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input className="input" style={{ paddingLeft: 36 }} type="password" value={pwForm[field]} onChange={e => setPwForm(f => ({ ...f, [field]: e.target.value }))} required minLength={field !== 'currentPassword' ? 6 : 1} />
                </div>
              </div>
            ))}
            <button className="btn btn-primary" type="submit" disabled={savingPw} style={{ alignSelf: 'flex-start' }}>
              {savingPw ? <span className="spinner" /> : <Lock size={16} />}
              Alterar senha
            </button>
          </form>
        </div>

        <button className="btn btn-danger btn-sm" onClick={() => { logout(); navigate('/login'); }}>
          Sair da conta
        </button>
      </div>
    </div>
  );
}
