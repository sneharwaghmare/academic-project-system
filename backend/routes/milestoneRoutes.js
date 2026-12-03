const express = require('express');
const router = express.Router();
const milestoneController = require('../controllers/milestoneController');
const { verifyToken, requireManager } = require('../middleware/auth');

router.get('/project/:projectId', verifyToken, milestoneController.getMilestones);
router.put('/:id', verifyToken, requireManager, milestoneController.updateMilestone);
router.post('/project/:projectId/override', verifyToken, requireManager, milestoneController.overrideProgress);

module.exports = router;
