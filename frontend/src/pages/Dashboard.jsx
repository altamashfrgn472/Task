import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { Avatar } from '../components/Sidebar';
import { format, isPast, parseISO } from 'date-fns';
import { AlertTriangle, CheckCircle2, Clock, FolderOpen, TrendingUp } from 'lucide-react';

function StatusBadge({ status }) {
  return <span className={`badge badge-${status}`}>{status?.replace('_', ' ')}</span>;
}
function PriorityBadge({ priority }) {
  return <span className={`badge badge-${priority}`}>{priority}</span>;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/dashboard').then(r => setData(r.data));
  }, []);

  if (!data) return <div className="page"><p className="text-muted">Loading dashboard...</p></div>;

  const taskStatusMap = {};
  data.taskStats.forEach(s => taskStatusMap[s.status] = s.count);
  const totalTasks = Object.values(taskStatusMap).reduce((a, b) => a + b, 0);

  const projectStatusMap = {};
  data.projectStats.forEach(s => projectStatusMap[s.status] = s.count);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Good morning, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="page-subtitle">Here's what's happening across your projects</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-4 mb-3">
        <div className="stat-card">
          <div className="stat-icon" style={{background:'rgba(124,108,252,0.15)'}}>
            <CheckCircle2 size={18} color="var(--accent)" />
          </div>
          <div className="stat-value" style={{color:'var(--accent)'}}>{data.totals.myTasksCount}</div>
          <div className="stat-label">My Tasks</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{background:'rgba(248,113,113,0.15)'}}>
            <AlertTriangle size={18} color="var(--red)" />
          </div>
          <div className="stat-value" style={{color:'var(--red)'}}>{data.totals.overdueCount}</div>
          <div className="stat-label">Overdue</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{background:'rgba(34,211,160,0.15)'}}>
            <TrendingUp size={18} color="var(--green)" />
          </div>
          <div className="stat-value" style={{color:'var(--green)'}}>{taskStatusMap['done'] || 0}</div>
          <div className="stat-label">Completed</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{background:'rgba(251,191,36,0.15)'}}>
            <FolderOpen size={18} color="var(--yellow)" />
          </div>
          <div className="stat-value" style={{color:'var(--yellow)'}}>{projectStatusMap['active'] || 0}</div>
          <div className="stat-label">Active Projects</div>
        </div>
      </div>

      <div className="grid grid-2 gap-2">
        {/* My Tasks */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 style={{fontWeight:700,fontSize:'1rem'}}>My Tasks</h2>
            <Link to="/my-tasks" className="btn btn-ghost btn-sm">View all</Link>
          </div>
          <div style={{display:'flex',flexDirection:'column',gap:'0.5rem'}}>
            {data.myTasks.length === 0 ? (
              <div className="card" style={{textAlign:'center',color:'var(--text3)',padding:'2rem'}}>No tasks assigned 🎉</div>
            ) : data.myTasks.map(task => (
              <div key={task.id} className="card card-sm">
                <div className="flex items-center justify-between mb-1">
                  <div className="task-title" style={{fontSize:'0.85rem'}}>{task.title}</div>
                  <StatusBadge status={task.status} />
                </div>
                <div className="flex items-center gap-1">
                  <PriorityBadge priority={task.priority} />
                  <span style={{fontSize:'0.75rem',color:'var(--text3)'}}>{task.project_name}</span>
                  {task.due_date && (
                    <span className={`task-due ${isPast(parseISO(task.due_date)) && task.status !== 'done' ? 'overdue' : ''}`}>
                      {format(parseISO(task.due_date), 'MMM d')}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right column */}
        <div style={{display:'flex',flexDirection:'column',gap:'1.5rem'}}>
          {/* Overdue */}
          {data.overdueTasks.length > 0 && (
            <div>
              <h2 style={{fontWeight:700,fontSize:'1rem',marginBottom:'0.75rem',color:'var(--red)'}}>
                <AlertTriangle size={16} style={{display:'inline',marginRight:'0.3rem'}} />
                Overdue ({data.overdueTasks.length})
              </h2>
              <div style={{display:'flex',flexDirection:'column',gap:'0.5rem'}}>
                {data.overdueTasks.slice(0,4).map(task => (
                  <div key={task.id} className="card card-sm" style={{borderColor:'rgba(248,113,113,0.2)'}}>
                    <div className="flex items-center justify-between">
                      <span style={{fontSize:'0.85rem',fontWeight:600}}>{task.title}</span>
                      <span style={{fontSize:'0.72rem',color:'var(--red)',fontFamily:'JetBrains Mono'}}>
                        {format(parseISO(task.due_date), 'MMM d')}
                      </span>
                    </div>
                    <span style={{fontSize:'0.75rem',color:'var(--text3)'}}>{task.project_name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Task breakdown */}
          <div>
            <h2 style={{fontWeight:700,fontSize:'1rem',marginBottom:'0.75rem'}}>Task Progress</h2>
            <div className="card">
              {[
                { key: 'todo', label: 'To Do', color: 'var(--text3)' },
                { key: 'in_progress', label: 'In Progress', color: 'var(--blue)' },
                { key: 'review', label: 'Review', color: 'var(--yellow)' },
                { key: 'done', label: 'Done', color: 'var(--green)' },
              ].map(s => (
                <div key={s.key} style={{marginBottom:'0.75rem'}}>
                  <div className="flex items-center justify-between mb-1">
                    <span style={{fontSize:'0.8rem',color:'var(--text2)'}}>{s.label}</span>
                    <span style={{fontSize:'0.8rem',fontWeight:600,color:s.color}}>{taskStatusMap[s.key] || 0}</span>
                  </div>
                  <div className="progress">
                    <div className="progress-bar" style={{
                      width: totalTasks ? `${((taskStatusMap[s.key]||0)/totalTasks)*100}%` : '0%',
                      background: s.color
                    }}/>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent activity */}
          <div>
            <h2 style={{fontWeight:700,fontSize:'1rem',marginBottom:'0.75rem'}}>Recent Activity</h2>
            <div style={{display:'flex',flexDirection:'column',gap:'0.5rem'}}>
              {data.recentTasks.map(task => (
                <div key={task.id} className="card card-sm flex items-center gap-1">
                  <Clock size={14} style={{color:'var(--text3)',flexShrink:0}} />
                  <div style={{flex:1,minWidth:0}}>
                    <span style={{fontSize:'0.83rem',fontWeight:600}} className="truncate">{task.title}</span>
                    <div style={{fontSize:'0.72rem',color:'var(--text3)'}}>{task.project_name}</div>
                  </div>
                  <StatusBadge status={task.status} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
