const express = require('express');
const router = express.Router();
const managerRegistrationController = require('../controllers/managerRegistrationController');
const { verifyToken, requireManager } = require('../middleware/auth');

router.get('/registration-code', verifyToken, requireManager, managerRegistrationController.getRegistrationCodeStatus);
router.put('/registration-code', verifyToken, requireManager, managerRegistrationController.setRegistrationCode);
router.get('/registrations', verifyToken, requireManager, managerRegistrationController.getPendingRegistrations);
router.post('/registrations/:id/approve', verifyToken, requireManager, managerRegistrationController.approveRegistration);
router.post('/registrations/:id/reject', verifyToken, requireManager, managerRegistrationController.rejectRegistration);

module.exports = router;
