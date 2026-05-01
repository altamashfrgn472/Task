import { useEffect, useState } from 'react';
import api from '../api';
import { format, isPast, parseISO } from 'date-fns';
import { CheckSquare } from 'lucide-react';

export default function MyTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get('/dashboard').then(r => {
      // Fetch all my tasks from all projects
      setTasks(r.data.myTasks);
      setLoading(false);
    });
  }, []);

  const filtered = filter === 'all' ? tasks : tasks.filter(t => t.status === filter);

  if (loading) return <div className="page"><p className="text-muted">Loading...</p></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Tasks</h1>
          <p className="page-subtitle">{tasks.length} task{tasks.length!==1?'s':''} assigned to you</p>
        </div>
      </div>

      <div className="tabs">
        {['all','todo','in_progress','review','done'].map(s => (
          <button key={s} className={`tab-btn ${filter===s?'active':''}`} onClick={()=>setFilter(s)}>
            {s === 'all' ? 'All' : s.replace('_',' ').replace(/\b\w/g,c=>c.toUpperCase())}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <CheckSquare size={48} />
          <h3>No tasks here</h3>
          <p>Tasks assigned to you will appear here</p>
        </div>
      ) : (
        <div style={{display:'flex',flexDirection:'column',gap:'0.5rem'}}>
          {filtered.map(task => (
            <div key={task.id} className="card card-sm">
              <div className="flex items-center justify-between">
                <div>
                  <div style={{fontWeight:600,marginBottom:'0.3rem'}}>{task.title}</div>
                  <div className="flex items-center gap-1">
                    <span className={`badge badge-${task.status}`}>{task.status.replace('_',' ')}</span>
                    <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                    <span style={{fontSize:'0.75rem',color:'var(--text3)'}}>{task.project_name}</span>
                  </div>
                </div>
                {task.due_date && (
                  <span className={`task-due ${isPast(parseISO(task.due_date)) && task.status !== 'done' ? 'overdue' : ''}`} style={{fontSize:'0.8rem'}}>
                    Due {format(parseISO(task.due_date), 'MMM d')}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
