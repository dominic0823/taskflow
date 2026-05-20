import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';
import toast from 'react-hot-toast';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchProjects = () => API.get('/projects').then(r => setProjects(r.data));

  useEffect(() => { fetchProjects(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post('/projects', form);
      toast.success('Project created!');
      setShowModal(false);
      setForm({ name: '', description: '' });
      fetchProjects();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  const s = {
    input: { width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #313244', background: '#181825', color: '#cdd6f4', fontSize: '14px', boxSizing: 'border-box', outline: 'none', marginBottom: '12px' },
    btn: { padding: '10px 20px', borderRadius: '8px', border: 'none', background: '#cba6f7', color: '#1e1e2e', fontWeight: '700', cursor: 'pointer', fontSize: '14px' },
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '700' }}>Projects</h2>
          <p style={{ margin: '4px 0 0', color: '#6c7086', fontSize: '14px' }}>{projects.length} projects</p>
        </div>
        <button style={s.btn} onClick={() => setShowModal(true)}>+ New Project</button>
      </div>

      {projects.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#6c7086', background: '#1e1e2e', borderRadius: '12px', border: '1px solid #313244' }}>
          <p style={{ fontSize: '32px', margin: '0 0 8px' }}>📁</p>
          <p>No projects yet. Create one to get started!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {projects.map(p => (
            <div key={p.id} onClick={() => navigate(`/projects/${p.id}`)}
              style={{ background: '#1e1e2e', border: '1px solid #313244', borderRadius: '12px', padding: '20px', cursor: 'pointer', transition: 'border-color 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = '#cba6f7'}
              onMouseLeave={e => e.currentTarget.style.borderColor = '#313244'}>
              <h3 style={{ margin: '0 0 8px', fontSize: '16px', fontWeight: '600' }}>{p.name}</h3>
              <p style={{ margin: '0 0 16px', color: '#6c7086', fontSize: '13px', minHeight: '20px' }}>{p.description || 'No description'}</p>
              <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#6c7086' }}>
                <span>👤 {p.member_count} members</span>
                <span>✅ {p.task_count} tasks</span>
              </div>
              <p style={{ margin: '12px 0 0', fontSize: '11px', color: '#45475a' }}>by {p.owner_name}</p>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: '#000000a0', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: '#1e1e2e', border: '1px solid #313244', borderRadius: '16px', padding: '32px', width: '100%', maxWidth: '420px' }}>
            <h3 style={{ margin: '0 0 24px', fontSize: '18px' }}>New Project</h3>
            <form onSubmit={handleCreate}>
              <input style={s.input} placeholder="Project name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              <textarea style={{ ...s.input, resize: 'vertical', minHeight: '80px' }} placeholder="Description (optional)" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ ...s.btn, background: 'transparent', color: '#cdd6f4', border: '1px solid #313244' }}>Cancel</button>
                <button style={s.btn} disabled={loading}>{loading ? 'Creating...' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
