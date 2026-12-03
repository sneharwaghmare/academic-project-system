const path = require('path');
const fs = require('fs');
const pool = require('../config/db');

// List All Academic Templates
const getTemplates = async (req, res) => {
  try {
    const { category } = req.query;
    let query = 'SELECT * FROM academic_templates WHERE is_active = 1';
    const params = [];

    if (category && category !== 'all') {
      query += ' AND category = ?';
      params.push(category);
    }

    query += ' ORDER BY id ASC';

    const [templates] = await pool.query(query, params);
    return res.json({ success: true, templates });
  } catch (error) {
    console.error('Get Templates Error:', error);
    return res.status(500).json({ success: false, message: 'Server error retrieving academic templates.' });
  }
};

// Download Template (DOCX or PDF)
const downloadTemplate = async (req, res) => {
  try {
    const { templateId } = req.params;
    const { format = 'docx' } = req.query; // 'docx' or 'pdf'

    const [templates] = await pool.query('SELECT * FROM academic_templates WHERE id = ?', [templateId]);
    if (templates.length === 0) {
      return res.status(404).json({ success: false, message: 'Academic template not found.' });
    }

    const template = templates[0];
    const relPath = format.toLowerCase() === 'pdf' ? template.pdf_storage_path : template.docx_storage_path;

    if (!relPath) {
      return res.status(404).json({ success: false, message: `The requested format (${format.toUpperCase()}) is not available for this template.` });
    }

    const filePath = path.join(__dirname, '..', relPath.replace(/^\//, ''));
    if (!fs.existsSync(filePath)) {
      // If physical sample file doesn't exist yet, we will generate a clean dynamic sample
      return res.status(404).json({ success: false, message: 'File is being prepared. Please try again in a moment.' });
    }

    const downloadName = `${template.title.replace(/\s+/g, '_')}_Template.${format.toLowerCase()}`;
    return res.download(filePath, downloadName);
  } catch (error) {
    console.error('Download Template Error:', error);
    return res.status(500).json({ success: false, message: 'Server error downloading template.' });
  }
};

// Manager Upload or Update Template
const saveTemplate = async (req, res) => {
  try {
    const { id, title, category, description, version, file_size } = req.body;

    if (!title || !category) {
      return res.status(400).json({ success: false, message: 'Title and category are required.' });
    }

    let docxPath = null;
    let pdfPath = null;

    if (req.files) {
      if (req.files.docx_file) {
        docxPath = `/uploads/templates/${req.files.docx_file[0].filename}`;
      }
      if (req.files.pdf_file) {
        pdfPath = `/uploads/templates/${req.files.pdf_file[0].filename}`;
      }
    }

    if (id) {
      // Update
      await pool.query(
        `UPDATE academic_templates SET
          title = ?,
          category = ?,
          description = ?,
          version = COALESCE(?, version),
          file_size = COALESCE(?, file_size),
          docx_storage_path = COALESCE(?, docx_storage_path),
          pdf_storage_path = COALESCE(?, pdf_storage_path)
         WHERE id = ?`,
        [title, category, description, version, file_size, docxPath, pdfPath, id]
      );
      return res.json({ success: true, message: 'Academic template updated successfully.' });
    } else {
      // Create new
      const [result] = await pool.query(
        `INSERT INTO academic_templates (title, category, description, version, file_size, docx_storage_path, pdf_storage_path)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [title, category, description, version || '1.0', file_size || '1.2 MB', docxPath, pdfPath]
      );
      return res.status(201).json({ success: true, message: 'New academic template added.', template_id: result.insertId });
    }
  } catch (error) {
    console.error('Save Template Error:', error);
    return res.status(500).json({ success: false, message: 'Server error saving academic template.' });
  }
};

// Manager Delete Template
const deleteTemplate = async (req, res) => {
  try {
    const { templateId } = req.params;
    await pool.query('DELETE FROM academic_templates WHERE id = ?', [templateId]);
    return res.json({ success: true, message: 'Template removed successfully.' });
  } catch (error) {
    console.error('Delete Template Error:', error);
    return res.status(500).json({ success: false, message: 'Server error deleting template.' });
  }
};

module.exports = {
  getTemplates,
  downloadTemplate,
  saveTemplate,
  deleteTemplate
};
