const express = require('express');
const { db } = require('./db');
const { authenticate } = require('./middleware');

const router = express.Router();

// GET /api/dashboard
router.get('/', authenticate, (req, res) => {
  const userId = req.user.id;
  const isAdmin = req.user.role === 'admin';

  // My tasks stats
  const myTasks = db.prepare(`
    SELECT t.*, p.name as project_name
    FROM tasks t JOIN projects p ON t.project_id = p.id
    WHERE t.assignee_id = ?
    ORDER BY t.due_date ASC
  `).all(userId);

  // Overdue tasks
  const overdueTasks = db.prepare(`
    SELECT t.*, p.name as project_name, u.name as assignee_name
    FROM tasks t 
    JOIN projects p ON t.project_id = p.id
    LEFT JOIN users u ON t.assignee_id = u.id
    WHERE t.due_date < date('now') AND t.status != 'done'
    ${isAdmin ? '' : `AND (t.assignee_id = ${userId} OR p.owner_id = ${userId} OR p.id IN (SELECT project_id FROM project_members WHERE user_id = ${userId}))`}
    ORDER BY t.due_date ASC
    LIMIT 10
  `).all();

  // Project stats
  const projectStats = isAdmin
    ? db.prepare(`SELECT status, COUNT(*) as count FROM projects GROUP BY status`).all()
    : db.prepare(`
        SELECT status, COUNT(*) as count FROM projects
        WHERE owner_id = ? OR id IN (SELECT project_id FROM project_members WHERE user_id = ?)
        GROUP BY status
      `).all(userId, userId);

  // Task status breakdown
  const taskStats = isAdmin
    ? db.prepare(`SELECT status, COUNT(*) as count FROM tasks GROUP BY status`).all()
    : db.prepare(`
        SELECT status, COUNT(*) as count FROM tasks
        WHERE assignee_id = ? OR project_id IN (
          SELECT id FROM projects WHERE owner_id = ?
          UNION SELECT project_id FROM project_members WHERE user_id = ?
        )
        GROUP BY status
      `).all(userId, userId, userId);

  // Recent activity (recently updated tasks)
  const recentTasks = db.prepare(`
    SELECT t.*, p.name as project_name, u.name as assignee_name
    FROM tasks t
    JOIN projects p ON t.project_id = p.id
    LEFT JOIN users u ON t.assignee_id = u.id
    ${isAdmin ? '' : `WHERE t.assignee_id = ${userId} OR p.owner_id = ${userId} OR p.id IN (SELECT project_id FROM project_members WHERE user_id = ${userId})`}
    ORDER BY t.updated_at DESC LIMIT 5
  `).all();

  res.json({
    myTasks: myTasks.slice(0, 5),
    overdueTasks,
    projectStats,
    taskStats,
    recentTasks,
    totals: {
      myTasksCount: myTasks.length,
      overdueCount: overdueTasks.length,
    }
  });
});

module.exports = router;
