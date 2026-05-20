import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const s = {
  page: { minHeight: '100vh', background: '#11111b', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  card: { background: '#1e1e2e', border: '1px solid #313244', borderRadius: '16px', padding: '40px', width: '100%', maxWidth: '400px' },
  title: { fontSize: '24px', fontWeight: '700', color: '#cba6f7', marginBottom: '8px' },
  sub: { color: '#6c7086', fontSize: '14px', marginBottom: '32px' },
  label: { display: 'block', marginBottom: '6px', fontSize: '13px', color: '#a6adc8' },
  input: { width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #313244', background: '#181825', color: '#cdd6f4', fontSize: '14px', boxSizing: 'border-box', outline: 'none' },
  btn: { width: '100%', padding: '12px', borderRadius: '8px', border: 'none', background: '#cba6f7', color: '#1e1e2e', fontWeight: '700', fontSize: '15px', cursor: 'pointer', marginTop: '8px' },
  group: { marginBottom: '16px' },
};

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'member' });
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signup(form.name, form.email, form.password, form.role);
      toast.success('Account created!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        <h1 style={s.title}>⚡ TaskFlow</h1>
        <p style={s.sub}>Create your account</p>
        <form onSubmit={handleSubmit}>
          <div style={s.group}>
            <label style={s.label}>Name</label>
            <input style={s.input} placeholder="Your name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div style={s.group}>
            <label style={s.label}>Email</label>
            <input style={s.input} type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div style={s.group}>
            <label style={s.label}>Password</label>
            <input style={s.input} type="password" placeholder="••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required minLength={6} />
          </div>
          <div style={s.group}>
            <label style={s.label}>Role</label>
            <select style={{ ...s.input, cursor: 'pointer' }} value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <button style={s.btn} disabled={loading}>{loading ? 'Creating...' : 'Create Account'}</button>
        </form>
        <p style={{ textAlign: 'center', marginTop: '20px', color: '#6c7086', fontSize: '14px' }}>
          Have an account? <Link to="/login" style={{ color: '#cba6f7', textDecoration: 'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
