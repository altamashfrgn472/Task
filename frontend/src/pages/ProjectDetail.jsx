import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { Avatar } from '../components/Sidebar';
import { format, isPast, parseISO } from 'date-fns';
import { Plus, ArrowLeft, Trash2, UserPlus, MessageSquare, X } from 'lucide-react';

const STATUS_COLS = [
  { key: 'todo', label: 'To Do' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'review', label: 'Review' },
  { key: 'done', label: 'Done' },
];

function Badge({ type, value }) {
  return <span className={`badge badge-${value}`}>{value?.replace('_', ' ')}</span>;
}

function TaskModal({ task, members, onClose, onUpdate, onDelete, projectId }) {
  const [form, setForm] = useState({ ...task });
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [saving, setSaving] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    api.get(`/projects/${projectId}/tasks/${task.id}/comments`).then(r => setComments(r.data.comments));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const res = await api.put(`/projects/${projectId}/tasks/${task.id}`, form);
      onUpdate(res.data.task);
    } finally { setSaving(false); }
  };

  const addComment = async () => {
    if (!newComment.trim()) return;
    const res = await api.post(`/projects/${projectId}/tasks/${task.id}/comments`, { content: newComment });
    setComments(c => [...c, res.data.comment]);
    setNewComment('');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{maxWidth:'600px'}} onClick={e=>e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">{task.title}</span>
          <div className="flex gap-1">
            {(user?.role === 'admin' || task.created_by === user?.id) && (
              <button className="btn btn-danger btn-sm" onClick={() => { onDelete(task.id); onClose(); }}><Trash2 size={13}/></button>
            )}
            <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={16}/></button>
          </div>
        </div>
        <div className="modal-body" style={{gap:'0.875rem'}}>
          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="review">Review</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="form-select" value={form.priority} onChange={e=>setForm(f=>({...f,priority:e.target.value}))}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Assignee</label>
            <select className="form-select" value={form.assignee_id || ''} onChange={e=>setForm(f=>({...f,assignee_id:e.target.value||null}))}>
              <option value="">Unassigned</option>
              {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Due Date</label>
            <input className="form-input" type="date" value={form.due_date || ''} onChange={e=>setForm(f=>({...f,due_date:e.target.value||null}))} />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" value={form.description || ''} onChange={e=>setForm(f=>({...f,description:e.target.value}))} placeholder="Task details..." />
          </div>

          {/* Comments */}
          <div>
            <div className="flex items-center gap-1 mb-2">
              <MessageSquare size={15} style={{color:'var(--text3)'}} />
              <span style={{fontSize:'0.85rem',fontWeight:600}}>Comments ({comments.length})</span>
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:'0.5rem',marginBottom:'0.75rem'}}>
              {comments.map(c => (
                <div key={c.id} className="card card-sm" style={{padding:'0.6rem 0.75rem'}}>
                  <div className="flex items-center gap-1 mb-1">
                    <Avatar name={c.user_name} color={c.user_avatar} size="" style={{width:20,height:20,fontSize:'0.6rem'}} />
                    <span style={{fontSize:'0.78rem',fontWeight:600}}>{c.user_name}</span>
                    <span style={{fontSize:'0.7rem',color:'var(--text3)'}}>{format(new Date(c.created_at), 'MMM d HH:mm')}</span>
                  </div>
                  <p style={{fontSize:'0.83rem',color:'var(--text2)'}}>{c.content}</p>
                </div>
              ))}
            </div>
            <div className="flex gap-1">
              <input className="form-input" placeholder="Add a comment..." value={newComment} onChange={e=>setNewComment(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); addComment(); } }} />
              <button className="btn btn-secondary btn-sm" onClick={addComment}>Post</button>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
          <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
        </div>
      </div>
    </div>
  );
}

function NewTaskModal({ projectId, members, onClose, onCreated }) {
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', assignee_id: '', due_date: '' });
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...form, assignee_id: form.assignee_id || null, due_date: form.due_date || null };
      const res = await api.post(`/projects/${projectId}/tasks`, payload);
      onCreated(res.data.task);
      onClose();
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">New Task</span>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={16}/></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input className="form-input" placeholder="Task title" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} required />
            </div>
            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select className="form-select" value={form.priority} onChange={e=>setForm(f=>({...f,priority:e.target.value}))}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input className="form-input" type="date" value={form.due_date} onChange={e=>setForm(f=>({...f,due_date:e.target.value}))} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Assign to</label>
              <select className="form-select" value={form.assignee_id} onChange={e=>setForm(f=>({...f,assignee_id:e.target.value}))}>
                <option value="">Unassigned</option>
                {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" placeholder="Optional details..." value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Creating...' : 'Create Task'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddMemberModal({ projectId, onClose, onAdded }) {
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState('');
  const [role, setRole] = useState('member');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/auth/users').then(r => setUsers(r.data.users));
  }, []);

  const handleAdd = async () => {
    if (!selected) return;
    setLoading(true);
    try {
      await api.post(`/projects/${projectId}/members`, { user_id: parseInt(selected), role });
      onAdded();
      onClose();
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">Add Member</span>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={16}/></button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">User</label>
            <select className="form-select" value={selected} onChange={e=>setSelected(e.target.value)}>
              <option value="">Select user...</option>
              {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Role</label>
            <select className="form-select" value={role} onChange={e=>setRole(e.target.value)}>
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleAdd} disabled={loading || !selected}>{loading ? 'Adding...' : 'Add Member'}</button>
        </div>
      </div>
    </div>
  );
}

export default function ProjectDetail() {
  const { projectId } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [members, setMembers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewTask, setShowNewTask] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [view, setView] = useState('board');

  const loadData = async () => {
    const [projRes, tasksRes] = await Promise.all([
      api.get(`/projects/${projectId}`),
      api.get(`/projects/${projectId}/tasks`)
    ]);
    setProject(projRes.data.project);
    setMembers(projRes.data.members);
    setTasks(tasksRes.data.tasks);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, [projectId]);

  const handleTaskUpdate = (updated) => {
    setTasks(ts => ts.map(t => t.id === updated.id ? updated : t));
    setSelectedTask(null);
  };

  const handleTaskDelete = async (taskId) => {
    await api.delete(`/projects/${projectId}/tasks/${taskId}`);
    setTasks(ts => ts.filter(t => t.id !== taskId));
  };

  const isOwnerOrAdmin = project?.owner_id === user?.id || user?.role === 'admin';

  if (loading) return <div className="page"><p className="text-muted">Loading...</p></div>;

  const tasksByStatus = {};
  STATUS_COLS.forEach(s => tasksByStatus[s.key] = tasks.filter(t => t.status === s.key));

  return (
    <div className="page">
      <div className="flex items-center gap-2 mb-2" style={{marginBottom:'0.5rem'}}>
        <Link to="/projects" className="btn btn-ghost btn-sm"><ArrowLeft size={16}/> Projects</Link>
      </div>

      <div className="page-header">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="page-title">{project.name}</h1>
            <span className={`badge badge-${project.status}`}>{project.status}</span>
          </div>
          {project.description && <p className="page-subtitle">{project.description}</p>}
        </div>
        <div className="flex gap-1">
          {isOwnerOrAdmin && (
            <button className="btn btn-secondary btn-sm" onClick={() => setShowAddMember(true)}>
              <UserPlus size={15}/> Add Member
            </button>
          )}
          <button className="btn btn-primary btn-sm" onClick={() => setShowNewTask(true)}>
            <Plus size={15}/> New Task
          </button>
        </div>
      </div>

      {/* Members row */}
      <div className="flex items-center gap-2 mb-3" style={{marginBottom:'1.5rem'}}>
        <div className="flex" style={{gap:'-4px'}}>
          {members.slice(0,6).map(m => (
            <div key={m.id} title={m.name} style={{marginLeft:'-6px',border:'2px solid var(--bg)'}}>
              <Avatar name={m.name} color={m.avatar} />
            </div>
          ))}
        </div>
        <span className="text-muted text-sm">{members.length} member{members.length !== 1 ? 's' : ''}</span>
        <span style={{fontSize:'0.75rem',color:'var(--text3)'}}>·</span>
        <span className="text-muted text-sm">{tasks.length} tasks</span>
      </div>

      {/* View toggle */}
      <div className="tabs">
        <button className={`tab-btn ${view==='board'?'active':''}`} onClick={()=>setView('board')}>Board</button>
        <button className={`tab-btn ${view==='list'?'active':''}`} onClick={()=>setView('list')}>List</button>
        <button className={`tab-btn ${view==='members'?'active':''}`} onClick={()=>setView('members')}>Members</button>
      </div>

      {/* Board view */}
      {view === 'board' && (
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'1rem',overflowX:'auto'}}>
          {STATUS_COLS.map(col => (
            <div key={col.key}>
              <div className="flex items-center justify-between mb-2">
                <span style={{fontWeight:700,fontSize:'0.85rem'}}>{col.label}</span>
                <span style={{fontSize:'0.75rem',color:'var(--text3)',background:'var(--bg3)',borderRadius:'999px',padding:'0.1rem 0.5rem'}}>
                  {tasksByStatus[col.key].length}
                </span>
              </div>
              <div style={{display:'flex',flexDirection:'column',gap:'0.5rem',minHeight:'200px'}}>
                {tasksByStatus[col.key].map(task => (
                  <div key={task.id} className="task-item" onClick={() => setSelectedTask(task)}>
                    <div className="task-title">{task.title}</div>
                    <div className="task-meta">
                      <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                      {task.assignee_name && (
                        <Avatar name={task.assignee_name} color={task.assignee_avatar} />
                      )}
                      {task.due_date && (
                        <span className={`task-due ${isPast(parseISO(task.due_date)) && task.status !== 'done' ? 'overdue' : ''}`}>
                          {format(parseISO(task.due_date), 'MMM d')}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
                <button className="btn btn-ghost btn-sm" style={{justifyContent:'center',border:'1px dashed var(--border)',borderRadius:'var(--radius)'}}
                  onClick={() => setShowNewTask(true)}>
                  <Plus size={14}/> Add
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* List view */}
      {view === 'list' && (
        <div style={{display:'flex',flexDirection:'column',gap:'0.5rem'}}>
          {tasks.length === 0 ? (
            <div className="empty-state"><h3>No tasks yet</h3></div>
          ) : tasks.map(task => (
            <div key={task.id} className="card card-sm flex items-center gap-2" style={{cursor:'pointer'}} onClick={() => setSelectedTask(task)}>
              <div style={{flex:1,minWidth:0}}>
                <span style={{fontWeight:600,fontSize:'0.9rem'}}>{task.title}</span>
              </div>
              <span className={`badge badge-${task.status}`}>{task.status.replace('_',' ')}</span>
              <span className={`badge badge-${task.priority}`}>{task.priority}</span>
              {task.assignee_name && <span style={{fontSize:'0.78rem',color:'var(--text2)'}}>{task.assignee_name}</span>}
              {task.due_date && (
                <span className={`task-due ${isPast(parseISO(task.due_date)) && task.status !== 'done' ? 'overdue' : ''}`}>
                  {format(parseISO(task.due_date), 'MMM d')}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Members view */}
      {view === 'members' && (
        <div className="grid grid-3">
          {members.map(m => (
            <div key={m.id} className="card flex items-center gap-2">
              <Avatar name={m.name} color={m.avatar} size="avatar-lg" />
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:700}}>{m.name}</div>
                <div style={{fontSize:'0.78rem',color:'var(--text2)'}}>{m.email}</div>
              </div>
              <span className={`badge badge-${m.role}`}>{m.role}</span>
              {isOwnerOrAdmin && m.id !== project.owner_id && (
                <button className="btn btn-ghost btn-sm" style={{color:'var(--text3)'}}
                  onClick={async () => {
                    if (!confirm('Remove member?')) return;
                    await api.delete(`/projects/${projectId}/members/${m.id}`);
                    setMembers(ms => ms.filter(x => x.id !== m.id));
                  }}>
                  <Trash2 size={13}/>
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {showNewTask && (
        <NewTaskModal projectId={projectId} members={members} onClose={() => setShowNewTask(false)}
          onCreated={t => setTasks(ts => [...ts, t])} />
      )}
      {showAddMember && (
        <AddMemberModal projectId={projectId} onClose={() => setShowAddMember(false)} onAdded={loadData} />
      )}
      {selectedTask && (
        <TaskModal task={selectedTask} members={members} projectId={projectId}
          onClose={() => setSelectedTask(null)} onUpdate={handleTaskUpdate} onDelete={handleTaskDelete} />
      )}
    </div>
  );
}
