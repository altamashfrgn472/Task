# TaskFlow — Team Task Manager

A full-stack task management app with role-based access control, project management, and real-time task tracking.

## 🚀 Live Demo
**URL:** [Deploy to Railway — see below]

## ✨ Features

- **Authentication** — JWT-based signup/login with secure bcrypt password hashing
- **Role-Based Access Control** — Admin (full access) and Member (project-scoped) roles
- **Project Management** — Create, edit, archive projects; invite members; track progress
- **Task Management** — Kanban board + list view; statuses (Todo → In Progress → Review → Done)
- **Task Details** — Priority levels, assignee, due dates, comments
- **Dashboard** — Personal task overview, overdue alerts, progress charts, recent activity
- **Admin Panel** — View all users across the platform

## 🛠 Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, React Router 6, Vite |
| Backend | Node.js, Express |
| Database | SQLite (better-sqlite3) |
| Auth | JWT + bcrypt |
| Validation | express-validator |
| Deployment | Railway |

## 📦 Local Development

### Prerequisites
- Node.js 18+

### Setup

```bash
# Clone the repo
git clone <your-repo-url>
cd taskflow

# Install backend dependencies
npm install --prefix backend

# Install frontend dependencies
npm install --prefix frontend

# Create .env file
cp .env.example .env
# Edit JWT_SECRET in .env

# Start backend (terminal 1)
npm run dev:backend

# Start frontend (terminal 2)
npm run dev:frontend
```

Frontend runs at `http://localhost:5173`  
Backend API at `http://localhost:5000`

## 🌐 Deploy to Railway

### Option 1: Railway CLI (Fastest)
```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

### Option 2: GitHub + Railway Dashboard
1. Push to GitHub: `git push origin main`
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Select your repo
4. Add environment variables (see below)
5. Deploy!

### Required Environment Variables (Railway)
```
JWT_SECRET=<your-random-secret-32-chars>
NODE_ENV=production
PORT=5000
```

Railway auto-assigns a public URL. Set `RAILWAY_STATIC_URL` if needed.

## 📡 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/auth/users` | List all users |

### Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects` | List accessible projects |
| POST | `/api/projects` | Create project |
| GET | `/api/projects/:id` | Project details + members |
| PUT | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project |
| POST | `/api/projects/:id/members` | Add member |
| DELETE | `/api/projects/:id/members/:userId` | Remove member |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects/:id/tasks` | List tasks (filterable) |
| POST | `/api/projects/:id/tasks` | Create task |
| PUT | `/api/projects/:id/tasks/:taskId` | Update task |
| DELETE | `/api/projects/:id/tasks/:taskId` | Delete task |
| GET | `/api/projects/:id/tasks/:taskId/comments` | Get comments |
| POST | `/api/projects/:id/tasks/:taskId/comments` | Add comment |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard` | Stats, my tasks, overdue, activity |

## 🔐 Role Permissions

| Action | Admin | Project Owner | Project Member |
|--------|-------|---------------|----------------|
| See all projects | ✅ | ❌ | ❌ |
| Create project | ✅ | ✅ | ✅ |
| Edit/delete project | ✅ | ✅ | ❌ |
| Add/remove members | ✅ | ✅ | ❌ |
| Create tasks | ✅ | ✅ | ✅ |
| Delete own tasks | ✅ | ✅ | ✅ |
| Delete any task | ✅ | ✅ | ❌ |
| View all users | ✅ | ❌ | ❌ |

## 📁 Project Structure

```
taskflow/
├── backend/
│   ├── server.js         # Express app entry
│   ├── db.js             # SQLite setup + schema
│   ├── middleware.js      # Auth + RBAC middleware
│   └── routes/
│       ├── auth.js
│       ├── projects.js
│       ├── tasks.js
│       └── dashboard.js
├── frontend/
│   ├── src/
│   │   ├── App.jsx       # Routes
│   │   ├── api.js        # Axios instance
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── components/
│   │   │   └── Sidebar.jsx
│   │   └── pages/
│   │       ├── Auth.jsx
│   │       ├── Dashboard.jsx
│   │       ├── Projects.jsx
│   │       ├── ProjectDetail.jsx
│   │       ├── MyTasks.jsx
│   │       └── AdminUsers.jsx
│   └── index.html
├── railway.toml
└── README.md
```

## 🎥 Demo Walkthrough

1. Sign up as Admin → explore dashboard
2. Create a project, add team members
3. Create tasks with priorities, assignees, due dates
4. Switch to Kanban board view, drag tasks across columns
5. Open a task → update status, add comment
6. View overdue tasks on dashboard
7. Admin: visit Users panel to see all accounts

---

Built with ❤️ in under 12 hours
