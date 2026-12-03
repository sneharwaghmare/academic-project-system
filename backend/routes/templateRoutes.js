const express = require('express');
const router = express.Router();
const templateController = require('../controllers/templateController');
const { verifyToken, requireManager } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

router.get('/', verifyToken, templateController.getTemplates);
router.get('/:templateId/download', verifyToken, templateController.downloadTemplate);
router.post(
  '/save',
  verifyToken,
  requireManager,
  upload.fields([
    { name: 'docx_file', maxCount: 1 },
    { name: 'pdf_file', maxCount: 1 }
  ]),
  templateController.saveTemplate
);
router.delete('/:templateId', verifyToken, requireManager, templateController.deleteTemplate);

module.exports = router;
