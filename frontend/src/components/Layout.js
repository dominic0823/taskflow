import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#11111b', color: '#cdd6f4' }}>
      <aside style={{ width: '240px', background: '#1e1e2e', borderRight: '1px solid #313244', display: 'flex', flexDirection: 'column', padding: '24px 0' }}>
        <div style={{ padding: '0 24px 24px', borderBottom: '1px solid #313244' }}>
          <h1 style={{ fontSize: '18px', fontWeight: '700', color: '#cba6f7', margin: 0 }}>⚡ TaskFlow</h1>
          <p style={{ fontSize: '12px', color: '#6c7086', margin: '4px 0 0' }}>{user?.name}</p>
          <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '12px', background: user?.role === 'admin' ? '#cba6f720' : '#89b4fa20', color: user?.role === 'admin' ? '#cba6f7' : '#89b4fa', marginTop: '4px', display: 'inline-block' }}>
            {user?.role}
          </span>
        </div>
        <nav style={{ flex: 1, padding: '16px 12px' }}>
          {[{ to: '/dashboard', icon: '📊', label: 'Dashboard' }, { to: '/projects', icon: '📁', label: 'Projects' }].map(({ to, icon, label }) => (
            <NavLink key={to} to={to} style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px',
              borderRadius: '8px', textDecoration: 'none', marginBottom: '4px',
              color: isActive ? '#cba6f7' : '#cdd6f4',
              background: isActive ? '#cba6f720' : 'transparent',
              fontSize: '14px', fontWeight: isActive ? '600' : '400'
            })}>
              {icon} {label}
            </NavLink>
          ))}
        </nav>
        <div style={{ padding: '16px 24px', borderTop: '1px solid #313244' }}>
          <button onClick={handleLogout} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #313244', background: 'transparent', color: '#f38ba8', cursor: 'pointer', fontSize: '14px' }}>
            Logout
          </button>
        </div>
      </aside>
      <main style={{ flex: 1, overflow: 'auto', padding: '32px' }}>
        <Outlet />
      </main>
    </div>
  );
}
