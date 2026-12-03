const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { verifyToken, requireManager, requireStudent } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

// UPI Configuration
router.get('/upi-settings', verifyToken, paymentController.getUpiSettings);
router.put('/upi-settings', verifyToken, requireManager, paymentController.updateUpiSettings);

// Project Payment Information & Dynamic QR Data
router.get('/project/:projectId', verifyToken, paymentController.getPaymentInfoForProject);

// Student submits payment proof (with optional screenshot upload)
router.post('/submit', verifyToken, requireStudent, upload.single('payment_screenshot'), paymentController.submitPayment);

// Manager Pending Queue
router.get('/pending', verifyToken, requireManager, paymentController.getPendingPayments);

// Manager verifies or declines payment
router.post('/:paymentId/verify', verifyToken, requireManager, paymentController.verifyPayment);

// Manager Payment Adjustments (Table 13: payment_adjustments)
router.post('/adjustment', verifyToken, requireManager, paymentController.recordAdjustment);

// Manager all payments directory
router.get('/all', verifyToken, requireManager, paymentController.getAllPayments);
router.get('/', verifyToken, requireManager, paymentController.getAllPayments);

module.exports = router;
