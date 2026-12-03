const express = require('express');
const router = express.Router();
const documentController = require('../controllers/documentController');
const { verifyToken, requireManager, requireStudent } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

router.post('/upload', verifyToken, requireManager, upload.single('file'), documentController.uploadDocument);
router.post('/submit', verifyToken, requireStudent, upload.single('file'), documentController.submitProjectDocument);
router.get('/project/:projectId', verifyToken, documentController.getProjectDocuments);
router.get('/:documentId/download', verifyToken, documentController.downloadDocument);
router.delete('/:documentId', verifyToken, requireManager, documentController.deleteDocument);

module.exports = router;
