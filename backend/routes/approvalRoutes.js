const express = require('express');
const router = express.Router();
const approvalController = require('../controllers/approvalController');
const { verifyToken, requireManager } = require('../middleware/auth');

router.post('/:id/review', verifyToken, requireManager, approvalController.reviewProject);
router.post('/:id/fees', verifyToken, requireManager, approvalController.setProjectFees);

module.exports = router;
