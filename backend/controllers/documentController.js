const path = require('path');
const fs = require('fs');
const pool = require('../config/db');

const removeUploadedDocumentFile = (file) => {
  if (!file) return;

  const filePath = path.join(__dirname, '..', 'uploads', 'documents', file.filename);
  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch (error) {
    console.error('Document Upload Cleanup Error:', error);
  }
};

// Upload Project Document (Manager Only)
const uploadDocument = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const managerId = req.user.id;
    const { project_id, title, category, description, version } = req.body;

    if (!project_id || !title || !category || !req.file) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Project ID, Title, Category, and File attachment are required.' });
    }

    const [projects] = await connection.query('SELECT * FROM projects WHERE id = ?', [project_id]);
    if (projects.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const project = projects[0];
    const storagePath = `/uploads/documents/${req.file.filename}`;
    const fileType = path.extname(req.file.originalname).replace('.', '').toUpperCase();
    const fileSize = `${(req.file.size / 1024).toFixed(1)} KB`;

    const [result] = await connection.query(
      `INSERT INTO documents (
        project_id, title, category, description, storage_path,
        file_type, file_size, version, uploaded_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        project_id,
        title,
        category,
        description || '',
        storagePath,
        fileType,
        fileSize,
        version || '1.0',
        managerId
      ]
    );

    // Activity Log
    await connection.query(
      `INSERT INTO activity_logs (actor_id, actor_role, project_id, action, new_value, description)
       VALUES (?, 'manager', ?, 'DOCUMENT_UPLOADED', ?, ?)`,
      [
        managerId,
        project_id,
        title,
        `Document "${title}" (${fileType}, v${version || '1.0'}) uploaded for project ${project.project_code}.`
      ]
    );

    // Notify Project Student
    await connection.query(
      `INSERT INTO notifications (recipient_role, recipient_id, project_id, title, message, type)
       VALUES ('student', ?, ?, 'New Document Available 📄', ?, 'document')`,
      [
        project.student_id,
        project_id,
        `A new document "${title}" has been uploaded for your project by the Project Manager.`
      ]
    );

    await connection.commit();
    return res.status(201).json({
      success: true,
      message: 'Document uploaded successfully.',
      document_id: result.insertId
    });
  } catch (error) {
    await connection.rollback();
    console.error('Upload Document Error:', error);
    return res.status(500).json({ success: false, message: 'Server error uploading project document.' });
  } finally {
    connection.release();
  }
};

// Submit a project document from a student to their manager
const submitProjectDocument = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const studentId = req.user.id;
    const { project_id, title, description } = req.body;

    if (!project_id || !title?.trim() || !req.file) {
      await connection.rollback();
      removeUploadedDocumentFile(req.file);
      return res.status(400).json({ success: false, message: 'Project ID, Title, and File attachment are required.' });
    }

    const [projects] = await connection.query(
      'SELECT id, student_id, project_code FROM projects WHERE id = ?',
      [project_id]
    );
    if (projects.length === 0) {
      await connection.rollback();
      removeUploadedDocumentFile(req.file);
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const project = projects[0];
    if (Number(project.student_id) !== Number(studentId)) {
      await connection.rollback();
      removeUploadedDocumentFile(req.file);
      return res.status(403).json({ success: false, message: 'You can only submit documents for your own project.' });
    }

    const storagePath = `/uploads/documents/${req.file.filename}`;
    const fileType = path.extname(req.file.originalname).replace('.', '').toUpperCase();
    const fileSize = `${(req.file.size / 1024).toFixed(1)} KB`;

    const [result] = await connection.query(
      `INSERT INTO documents (
        project_id, title, category, description, storage_path,
        file_type, file_size, version, uploaded_by, uploaded_by_student
      ) VALUES (?, ?, 'Student Submission', ?, ?, ?, ?, '1.0', NULL, ?)`,
      [
        project_id,
        title.trim(),
        description || '',
        storagePath,
        fileType,
        fileSize,
        studentId
      ]
    );

    await connection.query(
      `INSERT INTO activity_logs (actor_id, actor_role, project_id, action, new_value, description)
       VALUES (?, 'student', ?, 'DOCUMENT_SUBMITTED', ?, ?)`,
      [
        studentId,
        project_id,
        title.trim(),
        `Document "${title.trim()}" (${fileType}) submitted for project ${project.project_code}.`
      ]
    );

    await connection.commit();
    return res.status(201).json({
      success: true,
      message: 'Document submitted to your project manager.',
      document_id: result.insertId
    });
  } catch (error) {
    await connection.rollback();
    removeUploadedDocumentFile(req.file);
    console.error('Submit Project Document Error:', error);
    return res.status(500).json({ success: false, message: 'Server error submitting project document.' });
  } finally {
    connection.release();
  }
};

// Get Documents for a Project (Restricted to Manager and Project Members)
const getProjectDocuments = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { role, id: userId } = req.user;

    const [projects] = await pool.query('SELECT * FROM projects WHERE id = ?', [projectId]);
    if (projects.length === 0) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    if (role === 'student' && Number(projects[0].student_id) !== Number(userId)) {
      return res.status(403).json({ success: false, message: 'Access denied. You can only view documents for your own project.' });
    }

    const [documents] = await pool.query(
      'SELECT * FROM documents WHERE project_id = ? ORDER BY id DESC',
      [projectId]
    );

    return res.json({ success: true, documents });
  } catch (error) {
    console.error('Get Documents Error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching documents.' });
  }
};

// Download Document with Audit Log in Table 14: document_download_logs
const downloadDocument = async (req, res) => {
  try {
    const { documentId } = req.params;
    const { role, id: userId } = req.user;

    const [docs] = await pool.query('SELECT d.*, p.student_id FROM documents d JOIN projects p ON d.project_id = p.id WHERE d.id = ?', [documentId]);
    if (docs.length === 0) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    const doc = docs[0];
    if (role === 'student' && doc.student_id !== userId) {
      return res.status(403).json({ success: false, message: 'Unauthorized. You do not have permission to download this document.' });
    }

    // Record in Table 14: document_download_logs if student
    if (role === 'student') {
      await pool.query(
        'INSERT INTO document_download_logs (document_id, student_id) VALUES (?, ?)',
        [documentId, userId]
      );
    }

    const filePath = path.join(__dirname, '..', doc.storage_path.replace(/^\//, ''));
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'Physical file not found on server.' });
    }

    return res.download(filePath, doc.title + '.' + doc.file_type.toLowerCase());
  } catch (error) {
    console.error('Download Document Error:', error);
    return res.status(500).json({ success: false, message: 'Server error downloading document.' });
  }
};

// Delete Document (Manager Only)
const deleteDocument = async (req, res) => {
  try {
    const { documentId } = req.params;

    const [docs] = await pool.query('SELECT * FROM documents WHERE id = ?', [documentId]);
    if (docs.length === 0) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    const doc = docs[0];
    const filePath = path.join(__dirname, '..', doc.storage_path.replace(/^\//, ''));
    if (fs.existsSync(filePath)) {
      try { fs.unlinkSync(filePath); } catch (e) { /* ignore */ }
    }

    await pool.query('DELETE FROM documents WHERE id = ?', [documentId]);
    return res.json({ success: true, message: 'Document deleted successfully.' });
  } catch (error) {
    console.error('Delete Document Error:', error);
    return res.status(500).json({ success: false, message: 'Server error deleting document.' });
  }
};

module.exports = {
  uploadDocument,
  submitProjectDocument,
  getProjectDocuments,
  downloadDocument,
  deleteDocument
};
