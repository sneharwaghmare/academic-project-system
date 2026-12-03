const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { verifyToken, requireManager, requireStudent } = require('../middleware/auth');

// Manager student directory
router.get('/', verifyToken, requireManager, studentController.getAllStudents);
router.get('/:id', verifyToken, requireManager, studentController.getStudentById);

// Student profile update
router.put('/profile', verifyToken, requireStudent, studentController.updateStudentProfile);

module.exports = router;
