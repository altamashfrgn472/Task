import { useEffect, useState } from 'react';
import api from '../api';
import { Avatar } from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { Users } from 'lucide-react';

export default function AdminUsers() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  if (user?.role !== 'admin') return <Navigate to="/dashboard" />;

  useEffect(() => {
    api.get('/auth/users').then(r => setUsers(r.data.users)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page"><p className="text-muted">Loading...</p></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">{users.length} registered user{users.length!==1?'s':''}</p>
        </div>
      </div>

      <div className="grid grid-3">
        {users.map(u => (
          <div key={u.id} className="card flex items-center gap-2">
            <Avatar name={u.name} color={u.avatar} size="avatar-lg" />
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontWeight:700}}>{u.name}</div>
              <div style={{fontSize:'0.78rem',color:'var(--text2)'}} className="truncate">{u.email}</div>
            </div>
            <span className={`badge badge-${u.role}`}>{u.role}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
