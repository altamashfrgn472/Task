import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { Plus, FolderKanban, Users, CheckSquare, Trash2 } from 'lucide-react';

function ProjectCard({ project, onDelete }) {
  const progress = project.task_count > 0 ? Math.round((project.done_count / project.task_count) * 100) : 0;

  return (
    <div className="card" style={{display:'flex',flexDirection:'column',gap:'0.75rem'}}>
      <div className="flex items-center justify-between">
        <span className={`badge badge-${project.status}`}>{project.status}</span>
        {onDelete && (
          <button onClick={e=>{e.preventDefault();onDelete(project.id)}} className="btn btn-ghost btn-sm" style={{padding:'0.25rem',color:'var(--text3)'}}>
            <Trash2 size={14} />
          </button>
        )}
      </div>
      <Link to={`/projects/${project.id}`} style={{textDecoration:'none',color:'inherit'}}>
        <h3 style={{fontWeight:700,fontSize:'1rem',marginBottom:'0.25rem'}}>{project.name}</h3>
        {project.description && (
          <p style={{fontSize:'0.82rem',color:'var(--text2)',display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden'}}>
            {project.description}
          </p>
        )}
        <div className="flex items-center gap-2 mt-2" style={{fontSize:'0.78rem',color:'var(--text3)'}}>
          <span className="flex items-center gap-1"><Users size={12}/> {project.member_count}</span>
          <span className="flex items-center gap-1"><CheckSquare size={12}/> {project.task_count} tasks</span>
        </div>
        <div style={{marginTop:'0.75rem'}}>
          <div className="flex items-center justify-between mb-1">
            <span style={{fontSize:'0.72rem',color:'var(--text3)'}}>Progress</span>
            <span style={{fontSize:'0.72rem',fontWeight:600,color:'var(--accent)'}}>{progress}%</span>
          </div>
          <div className="progress">
            <div className="progress-bar" style={{width:`${progress}%`}} />
          </div>
        </div>
      </Link>
    </div>
  );
}

function NewProjectModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/projects', form);
      onCreated(res.data.project);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create project');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">New Project</span>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="auth-error">{error}</div>}
            <div className="form-group">
              <label className="form-label">Project Name *</label>
              <input className="form-input" placeholder="e.g. Website Redesign" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} required />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" placeholder="What's this project about?" value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Creating...' : 'Create Project'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    api.get('/projects').then(r => setProjects(r.data.projects)).finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this project and all its tasks?')) return;
    await api.delete(`/projects/${id}`);
    setProjects(p => p.filter(x => x.id !== id));
  };

  if (loading) return <div className="page"><p className="text-muted">Loading...</p></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Projects</h1>
          <p className="page-subtitle">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="empty-state">
          <FolderKanban size={48} />
          <h3>No projects yet</h3>
          <p>Create your first project to get started</p>
          <button className="btn btn-primary" style={{marginTop:'1rem'}} onClick={() => setShowModal(true)}>
            <Plus size={16} /> New Project
          </button>
        </div>
      ) : (
        <div className="grid grid-3">
          {projects.map(p => (
            <ProjectCard key={p.id} project={p}
              onDelete={(user?.role === 'admin' || p.owner_id === user?.id) ? handleDelete : null}
            />
          ))}
        </div>
      )}

      {showModal && <NewProjectModal onClose={() => setShowModal(false)} onCreated={p => setProjects(prev => [p, ...prev])} />}
    </div>
  );
}
