import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { format, isPast, parseISO } from 'date-fns';

const statusColors = { todo: '#89b4fa', 'in-progress': '#fab387', done: '#a6e3a1', blocked: '#f38ba8' };
const priorityColors = { low: '#a6e3a1', medium: '#f9e2af', high: '#fab387', urgent: '#f38ba8' };

const s = {
  input: { width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #313244', background: '#181825', color: '#cdd6f4', fontSize: '14px', boxSizing: 'border-box', outline: 'none', marginBottom: '12px' },
  btn: { padding: '10px 20px', borderRadius: '8px', border: 'none', background: '#cba6f7', color: '#1e1e2e', fontWeight: '700', cursor: 'pointer', fontSize: '14px' },
  select: { width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #313244', background: '#181825', color: '#cdd6f4', fontSize: '14px', boxSizing: 'border-box', outline: 'none', marginBottom: '12px', cursor: 'pointer' },
};

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: '#000000a0', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
      <div style={{ background: '#1e1e2e', border: '1px solid #313244', borderRadius: '16px', padding: '32px', width: '100%', maxWidth: '480px', maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
          <h3 style={{ margin: 0, fontSize: '18px' }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#6c7086', cursor: 'pointer', fontSize: '20px' }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', status: 'todo', priority: 'medium', assignee_id: '', due_date: '' });
  const [memberEmail, setMemberEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchAll = async () => {
    try {
      const [pRes, tRes, uRes] = await Promise.all([
        API.get(`/projects/${id}`),
        API.get(`/tasks/project/${id}${filterStatus ? `?status=${filterStatus}` : ''}`),
        API.get('/users'),
      ]);
      setProject(pRes.data);
      setTasks(tRes.data);
      setUsers(uRes.data);
    } catch {
      navigate('/projects');
    }
  };

  useEffect(() => { fetchAll(); }, [id, filterStatus]);

  const isOwnerOrAdmin = project?.owner_id === user?.id || user?.role === 'admin';

  const openCreateTask = () => {
    setEditingTask(null);
    setTaskForm({ title: '', description: '', status: 'todo', priority: 'medium', assignee_id: '', due_date: '' });
    setShowTaskModal(true);
  };

  const openEditTask = (task) => {
    setEditingTask(task);
    setTaskForm({ title: task.title, description: task.description || '', status: task.status, priority: task.priority, assignee_id: task.assignee_id || '', due_date: task.due_date || '' });
    setShowTaskModal(true);
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...taskForm, project_id: id, assignee_id: taskForm.assignee_id || null };
      if (editingTask) {
        await API.put(`/tasks/${editingTask.id}`, payload);
        toast.success('Task updated!');
      } else {
        await API.post('/tasks', payload);
        toast.success('Task created!');
      }
      setShowTaskModal(false);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await API.delete(`/tasks/${taskId}`);
      toast.success('Task deleted');
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post(`/projects/${id}/members`, { email: memberEmail });
      toast.success('Member added!');
      setMemberEmail('');
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMember = async (userId) => {
    try {
      await API.delete(`/projects/${id}/members/${userId}`);
      toast.success('Member removed');
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    }
  };

  const handleDeleteProject = async () => {
    if (!window.confirm('Delete this project and all its tasks?')) return;
    try {
      await API.delete(`/projects/${id}`);
      toast.success('Project deleted');
      navigate('/projects');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    }
  };

  const quickStatusChange = async (task, newStatus) => {
    try {
      await API.put(`/tasks/${task.id}`, { status: newStatus });
      fetchAll();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  if (!project) return <div style={{ color: '#6c7086', padding: '40px' }}>Loading...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <button onClick={() => navigate('/projects')} style={{ background: 'none', border: 'none', color: '#6c7086', cursor: 'pointer', fontSize: '14px', padding: 0, marginBottom: '8px' }}>← Back</button>
          <h2 style={{ margin: '0 0 4px', fontSize: '24px', fontWeight: '700' }}>{project.name}</h2>
          <p style={{ margin: 0, color: '#6c7086', fontSize: '14px' }}>{project.description}</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {isOwnerOrAdmin && (
            <>
              <button onClick={() => setShowMemberModal(true)} style={{ ...s.btn, background: '#89b4fa20', color: '#89b4fa', border: '1px solid #89b4fa50' }}>👥 Members</button>
              <button onClick={openCreateTask} style={s.btn}>+ Task</button>
              <button onClick={handleDeleteProject} style={{ ...s.btn, background: '#f38ba820', color: '#f38ba8', border: '1px solid #f38ba850' }}>Delete</button>
            </>
          )}
          {!isOwnerOrAdmin && <button onClick={openCreateTask} style={s.btn}>+ Task</button>}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {['', 'todo', 'in-progress', 'done', 'blocked'].map(st => (
          <button key={st} onClick={() => setFilterStatus(st)}
            style={{ padding: '6px 14px', borderRadius: '20px', border: `1px solid ${filterStatus === st ? '#cba6f7' : '#313244'}`, background: filterStatus === st ? '#cba6f720' : 'transparent', color: filterStatus === st ? '#cba6f7' : '#6c7086', cursor: 'pointer', fontSize: '13px' }}>
            {st || 'All'}
          </button>
        ))}
      </div>

      {tasks.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#6c7086', background: '#1e1e2e', borderRadius: '12px', border: '1px solid #313244' }}>
          <p style={{ fontSize: '32px', margin: '0 0 8px' }}>📋</p>
          <p>No tasks found. Create one!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {tasks.map(task => {
            const overdue = task.due_date && isPast(parseISO(task.due_date)) && task.status !== 'done';
            return (
              <div key={task.id} style={{ background: '#1e1e2e', border: `1px solid ${overdue ? '#f38ba850' : '#313244'}`, borderRadius: '10px', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                    <h4 style={{ margin: 0, fontSize: '15px', fontWeight: '600', color: overdue ? '#f38ba8' : '#cdd6f4' }}>{task.title}</h4>
                    <span style={{ padding: '2px 8px', borderRadius: '20px', fontSize: '11px', background: `${priorityColors[task.priority]}20`, color: priorityColors[task.priority] }}>{task.priority}</span>
                    {overdue && <span style={{ fontSize: '11px', color: '#f38ba8' }}>⚠ Overdue</span>}
                  </div>
                  {task.description && <p style={{ margin: '0 0 8px', color: '#6c7086', fontSize: '13px' }}>{task.description}</p>}
                  <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#6c7086' }}>
                    {task.assignee_name && <span>👤 {task.assignee_name}</span>}
                    {task.due_date && <span>📅 {format(parseISO(task.due_date), 'MMM d, yyyy')}</span>}
                    <span>by {task.creator_name}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <select value={task.status} onChange={e => quickStatusChange(task, e.target.value)}
                    style={{ padding: '6px 10px', borderRadius: '20px', border: `1px solid ${statusColors[task.status]}50`, background: `${statusColors[task.status]}15`, color: statusColors[task.status], cursor: 'pointer', fontSize: '12px', outline: 'none' }}>
                    {['todo', 'in-progress', 'done', 'blocked'].map(st => <option key={st} value={st}>{st}</option>)}
                  </select>
                  <button onClick={() => openEditTask(task)} style={{ background: 'none', border: '1px solid #313244', borderRadius: '6px', color: '#6c7086', cursor: 'pointer', padding: '6px 10px', fontSize: '12px' }}>Edit</button>
                  <button onClick={() => handleDeleteTask(task.id)} style={{ background: 'none', border: '1px solid #f38ba830', borderRadius: '6px', color: '#f38ba8', cursor: 'pointer', padding: '6px 10px', fontSize: '12px' }}>Del</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showTaskModal && (
        <Modal title={editingTask ? 'Edit Task' : 'New Task'} onClose={() => setShowTaskModal(false)}>
          <form onSubmit={handleTaskSubmit}>
            <input style={s.input} placeholder="Task title" value={taskForm.title} onChange={e => setTaskForm({ ...taskForm, title: e.target.value })} required />
            <textarea style={{ ...s.input, resize: 'vertical', minHeight: '60px' }} placeholder="Description" value={taskForm.description} onChange={e => setTaskForm({ ...taskForm, description: e.target.value })} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <select style={s.select} value={taskForm.status} onChange={e => setTaskForm({ ...taskForm, status: e.target.value })}>
                {['todo', 'in-progress', 'done', 'blocked'].map(st => <option key={st} value={st}>{st}</option>)}
              </select>
              <select style={s.select} value={taskForm.priority} onChange={e => setTaskForm({ ...taskForm, priority: e.target.value })}>
                {['low', 'medium', 'high', 'urgent'].map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <select style={s.select} value={taskForm.assignee_id} onChange={e => setTaskForm({ ...taskForm, assignee_id: e.target.value })}>
              <option value="">Unassigned</option>
              {project.members?.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
            <input style={s.input} type="date" value={taskForm.due_date} onChange={e => setTaskForm({ ...taskForm, due_date: e.target.value })} />
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setShowTaskModal(false)} style={{ ...s.btn, background: 'transparent', color: '#cdd6f4', border: '1px solid #313244' }}>Cancel</button>
              <button style={s.btn} disabled={loading}>{loading ? 'Saving...' : editingTask ? 'Update' : 'Create'}</button>
            </div>
          </form>
        </Modal>
      )}

      {showMemberModal && (
        <Modal title="Manage Members" onClose={() => setShowMemberModal(false)}>
          <form onSubmit={handleAddMember} style={{ marginBottom: '24px' }}>
            <input style={s.input} type="email" placeholder="Member email" value={memberEmail} onChange={e => setMemberEmail(e.target.value)} required />
            <button style={s.btn} disabled={loading}>{loading ? 'Adding...' : 'Add Member'}</button>
          </form>
          <div>
            {project.members?.map(m => (
              <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #313244' }}>
                <div>
                  <p style={{ margin: 0, fontSize: '14px' }}>{m.name}</p>
                  <p style={{ margin: 0, fontSize: '12px', color: '#6c7086' }}>{m.email} · {m.role}</p>
                </div>
                {m.id !== project.owner_id && isOwnerOrAdmin && (
                  <button onClick={() => handleRemoveMember(m.id)} style={{ background: 'none', border: '1px solid #f38ba830', borderRadius: '6px', color: '#f38ba8', cursor: 'pointer', padding: '4px 10px', fontSize: '12px' }}>Remove</button>
                )}
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}
