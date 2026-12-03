const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { verifyToken, requireManager, requireStudent } = require('../middleware/auth');

// Dashboard analytics
router.get('/dashboard', verifyToken, requireManager, reportController.getManagerDashboardStats);
router.get('/manager-dashboard', verifyToken, requireManager, reportController.getManagerDashboardStats);
router.get('/student-dashboard', verifyToken, requireStudent, reportController.getStudentDashboardStats);

// Section 14 Reports
router.get('/projects', verifyToken, requireManager, reportController.getProjectsReport);
router.get('/payments', verifyToken, requireManager, reportController.getPaymentsReport);
router.get('/revenue', verifyToken, requireManager, reportController.getRevenueReport);

// CSV Exports
router.get('/export/projects-csv', verifyToken, requireManager, reportController.exportProjectsCsv);
router.get('/export/payments-csv', verifyToken, requireManager, reportController.exportPaymentsCsv);

module.exports = router;
