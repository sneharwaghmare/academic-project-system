const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const approvalController = require('../controllers/approvalController');
const { verifyToken, requireStudent, requireManager } = require('../middleware/auth');

// Registration (Both / and /register)
router.post('/register', verifyToken, requireStudent, projectController.registerProject);
router.post('/', verifyToken, requireStudent, projectController.registerProject);

// Listing & Details
router.get('/', verifyToken, projectController.getProjects);
router.get('/:id', verifyToken, projectController.getProjectById);

// Update Project (Allowed for student when Draft or Changes Requested)
router.put('/:id', verifyToken, requireStudent, projectController.updateProject);

// Student submits project (or resubmits changes)
router.post('/:id/submit', verifyToken, requireStudent, async (req, res) => {
  const pool = require('../config/db');
  try {
    const { id } = req.params;
    const studentId = req.user.id;
    const [projects] = await pool.query('SELECT * FROM projects WHERE id = ? AND student_id = ?', [id, studentId]);
    if (projects.length === 0) {
      return res.status(404).json({ success: false, message: 'Project not found or not owned by student.' });
    }
    await pool.query("UPDATE projects SET approval_status = 'Pending' WHERE id = ?", [id]);
    await pool.query(
      `INSERT INTO activity_logs (actor_id, actor_role, project_id, action, previous_value, new_value, description)
       VALUES (?, 'student', ?, 'PROJECT_RESUBMITTED', ?, 'Pending', 'Student resubmitted project proposal for manager review.')`,
      [studentId, id, projects[0].approval_status]
    );
    return res.json({ success: true, message: 'Project successfully submitted for Review Board evaluation.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Manager Approval REST Endpoints
router.post('/:id/approve', verifyToken, requireManager, approvalController.approveProject);
router.post('/:id/reject', verifyToken, requireManager, approvalController.rejectProject);
router.post('/:id/request-changes', verifyToken, requireManager, approvalController.requestChanges);

module.exports = router;
