import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, LogOut, Settings, Users, CheckSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function Avatar({ name, color, size = '' }) {
  return (
    <div className={`avatar ${size}`} style={{ background: color || '#6366f1' }}>
      {name?.charAt(0).toUpperCase()}
    </div>
  );
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">TF</div>
        <div className="sidebar-logo-text">Task<span>Flow</span></div>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={18} /> Dashboard
        </NavLink>
        <NavLink to="/projects" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <FolderKanban size={18} /> Projects
        </NavLink>
        <NavLink to="/my-tasks" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <CheckSquare size={18} /> My Tasks
        </NavLink>
        {user?.role === 'admin' && (
          <>
            <div className="sidebar-section-title" style={{marginTop:'0.75rem'}}>Admin</div>
            <NavLink to="/admin/users" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Users size={18} /> Users
            </NavLink>
          </>
        )}
      </nav>

      <div className="sidebar-user">
        <Avatar name={user?.name} color={user?.avatar} />
        <div className="sidebar-user-info">
          <div className="sidebar-user-name">{user?.name}</div>
          <div className="sidebar-user-role">{user?.role}</div>
        </div>
        <button onClick={handleLogout} className="btn btn-ghost btn-sm" title="Logout" style={{padding:'0.35rem'}}>
          <LogOut size={15} />
        </button>
      </div>
    </aside>
  );
}

export { Avatar };
