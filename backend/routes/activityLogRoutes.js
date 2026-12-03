const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verifyToken, requireManager } = require('../middleware/auth');

// Manager: Get System Activity Logs & Audit Trail (SRS Section 14, 15 table 11)
router.get('/', verifyToken, requireManager, async (req, res) => {
  try {
    const { action, project_id, limit = 100 } = req.query;

    let query = `
      SELECT 
        a.*,
        p.project_code,
        p.project_name,
        CASE 
          WHEN a.actor_role = 'manager' THEN (SELECT full_name FROM managers WHERE id = a.actor_id LIMIT 1)
          WHEN a.actor_role = 'student' THEN (SELECT full_name FROM students WHERE id = a.actor_id LIMIT 1)
          ELSE 'System'
        END as actor_name
      FROM activity_logs a
      LEFT JOIN projects p ON a.project_id = p.id
      WHERE 1=1
    `;
    const params = [];

    if (action) {
      query += ` AND a.action = ?`;
      params.push(action);
    }

    if (project_id) {
      query += ` AND a.project_id = ?`;
      params.push(project_id);
    }

    query += ` ORDER BY a.id DESC LIMIT ?`;
    params.push(Number(limit));

    const [logs] = await pool.query(query, params);

    return res.json({
      success: true,
      count: logs.length,
      logs
    });
  } catch (error) {
    console.error('Get Activity Logs Error:', error);
    return res.status(500).json({ success: false, message: 'Server error retrieving system audit logs.' });
  }
});

module.exports = router;
