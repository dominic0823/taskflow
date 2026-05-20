import { useState, useEffect } from 'react';
import API from '../api';
import { useAuth } from '../context/AuthContext';
import { format, isPast, parseISO } from 'date-fns';

const statusColors = { todo: '#89b4fa', 'in-progress': '#fab387', done: '#a6e3a1', blocked: '#f38ba8' };
const priorityColors = { low: '#a6e3a1', medium: '#f9e2af', high: '#fab387', urgent: '#f38ba8' };

function StatCard({ label, value, color }) {
  return (
    <div style={{ background: '#1e1e2e', border: '1px solid #313244', borderRadius: '12px', padding: '20px 24px', flex: 1 }}>
      <p style={{ color: '#6c7086', fontSize: '13px', margin: '0 0 8px' }}>{label}</p>
      <p style={{ color: color || '#cdd6f4', fontSize: '32px', fontWeight: '700', margin: 0 }}>{value}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    API.get('/users/stats').then(r => setStats(r.data));
    API.get('/tasks/my').then(r => setTasks(r.data));
  }, []);

  const statusMap = {};
  stats?.byStatus?.forEach(s => { statusMap[s.status] = s.count; });

  return (
    <div>
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#cdd6f4', margin: '0 0 4px' }}>Good day, {user?.name} 👋</h2>
        <p style={{ color: '#6c7086', fontSize: '14px', margin: 0 }}>Here's your task overview</p>
      </div>

      <div style={{ display: 'flex', gap: '16px', marginBottom: '32px', flexWrap: 'wrap' }}>
        <StatCard label="Total Tasks" value={stats?.totalTasks || 0} color="#cba6f7" />
        <StatCard label="In Progress" value={statusMap['in-progress'] || 0} color="#fab387" />
        <StatCard label="Completed" value={statusMap['done'] || 0} color="#a6e3a1" />
        <StatCard label="Overdue" value={stats?.overdue || 0} color="#f38ba8" />
        <StatCard label="Projects" value={stats?.projects || 0} color="#89b4fa" />
      </div>

      <div style={{ background: '#1e1e2e', border: '1px solid #313244', borderRadius: '12px', overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #313244' }}>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>My Tasks</h3>
        </div>
        {tasks.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#6c7086' }}>No tasks yet. Join a project to get started!</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr style={{ background: '#181825' }}>
                {['Task', 'Project', 'Status', 'Priority', 'Due'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', color: '#6c7086', fontWeight: '500', borderBottom: '1px solid #313244' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tasks.map(task => {
                const overdue = task.due_date && isPast(parseISO(task.due_date)) && task.status !== 'done';
                return (
                  <tr key={task.id} style={{ borderBottom: '1px solid #313244' }}>
                    <td style={{ padding: '12px 16px', color: overdue ? '#f38ba8' : '#cdd6f4' }}>{task.title}</td>
                    <td style={{ padding: '12px 16px', color: '#6c7086' }}>{task.project_name}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '12px', background: `${statusColors[task.status]}20`, color: statusColors[task.status] }}>{task.status}</span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '12px', background: `${priorityColors[task.priority]}20`, color: priorityColors[task.priority] }}>{task.priority}</span>
                    </td>
                    <td style={{ padding: '12px 16px', color: overdue ? '#f38ba8' : '#6c7086', fontSize: '13px' }}>
                      {task.due_date ? format(parseISO(task.due_date), 'MMM d') : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
