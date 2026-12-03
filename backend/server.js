const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

const pool = require('./config/db');

// Import Route Handlers
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const projectRoutes = require('./routes/projectRoutes');
const approvalRoutes = require('./routes/approvalRoutes');
const milestoneRoutes = require('./routes/milestoneRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const documentRoutes = require('./routes/documentRoutes');
const templateRoutes = require('./routes/templateRoutes');
const reportRoutes = require('./routes/reportRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const activityLogRoutes = require('./routes/activityLogRoutes');
const managerRegistrationRoutes = require('./routes/managerRegistrationRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Serve Uploaded Files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/approvals', approvalRoutes);
app.use('/api/milestones', milestoneRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/templates', templateRoutes);
app.use('/api/academic-resources', templateRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/activity-logs', activityLogRoutes);
app.use('/api/managers', managerRegistrationRoutes);

// Direct Section 16 REST aliases
const { verifyToken, requireManager } = require('./middleware/auth');
const paymentController = require('./controllers/paymentController');
const projectController = require('./controllers/projectController');
app.get('/api/manager/payments/pending', verifyToken, requireManager, paymentController.getPendingPayments);
app.get('/api/manager/projects', verifyToken, requireManager, projectController.getProjects);

// System Health Check
app.get('/api/health', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1 as alive');
    res.json({
      status: 'UP',
      database: 'MySQL Connected (academic_project_management)',
      app: 'Academic Project Monitoring & Management System',
      organization: 'Webdroid',
      version: '1.0.0',
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ status: 'DOWN', database: 'MySQL Disconnected', error: err.message });
  }
});

// Centralized Error Handling
app.use((err, req, res, next) => {
  console.error('Unhandled Application Error:', err);
  if (err.name === 'MulterError') {
    return res.status(400).json({ success: false, message: `Upload error: ${err.message}` });
  }
  return res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
});

const ensureProgressOverrideColumn = async () => {
  const [columns] = await pool.query(
    `SELECT COLUMN_NAME
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'projects'
       AND COLUMN_NAME = 'manual_progress_override'`
  );

  if (columns.length === 0) {
    await pool.query(
      'ALTER TABLE projects ADD COLUMN manual_progress_override TINYINT(1) NOT NULL DEFAULT 0 AFTER progress_percentage'
    );
    console.log('Database migration applied: projects.manual_progress_override');
  }
};

const ensureManagerRegistrationRequestsTable = async () => {
  await pool.query(
    `CREATE TABLE IF NOT EXISTS manager_registration_requests (
      id INT NOT NULL AUTO_INCREMENT,
      full_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      password_hash VARCHAR(255) DEFAULT NULL,
      phone VARCHAR(50) NOT NULL,
      designation VARCHAR(255) NOT NULL,
      status ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending',
      invitation_verified TINYINT(1) NOT NULL DEFAULT 0,
      reviewed_by INT DEFAULT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      reviewed_at TIMESTAMP NULL DEFAULT NULL,
      PRIMARY KEY (id),
      UNIQUE KEY uq_manager_registration_email (email),
      KEY idx_manager_registration_status (status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
  );

  const [columns] = await pool.query(
    `SELECT COLUMN_NAME
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'manager_registration_requests'
       AND COLUMN_NAME = 'invitation_verified'`
  );
  if (columns.length === 0) {
    await pool.query(
      'ALTER TABLE manager_registration_requests ADD COLUMN invitation_verified TINYINT(1) NOT NULL DEFAULT 0 AFTER status'
    );
    console.log('Database migration applied: manager_registration_requests.invitation_verified');
  }

  await pool.query(
    `CREATE TABLE IF NOT EXISTS manager_registration_settings (
      id TINYINT NOT NULL,
      code_hash VARCHAR(255) NOT NULL,
      updated_by INT NOT NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
  );
};

const ensureStudentDocumentSubmissionSchema = async () => {
  const [columns] = await pool.query(
    `SELECT COLUMN_NAME, IS_NULLABLE AS is_nullable
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'documents'
       AND COLUMN_NAME IN ('uploaded_by', 'uploaded_by_student')`
  );

  const uploadedByColumn = columns.find(column => column.COLUMN_NAME === 'uploaded_by');
  if (!uploadedByColumn) {
    throw new Error('Required documents.uploaded_by column is missing.');
  }

  const studentUploaderColumn = columns.find(column => column.COLUMN_NAME === 'uploaded_by_student');
  if (!studentUploaderColumn) {
    await pool.query(
      'ALTER TABLE documents ADD COLUMN uploaded_by_student INT NULL DEFAULT NULL AFTER uploaded_by'
    );
    console.log('Database migration applied: documents.uploaded_by_student');
  }

  if (uploadedByColumn.is_nullable === 'NO') {
    const [managerForeignKeys] = await pool.query(
      `SELECT CONSTRAINT_NAME
       FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = 'documents'
         AND COLUMN_NAME = 'uploaded_by'
         AND REFERENCED_TABLE_NAME = 'managers'`
    );

    for (const foreignKey of managerForeignKeys) {
      const constraintName = foreignKey.CONSTRAINT_NAME.replace(/`/g, '``');
      await pool.query(`ALTER TABLE documents DROP FOREIGN KEY \`${constraintName}\``);
    }

    await pool.query('ALTER TABLE documents MODIFY COLUMN uploaded_by INT(11) NULL DEFAULT NULL');

    for (const foreignKey of managerForeignKeys) {
      const constraintName = foreignKey.CONSTRAINT_NAME.replace(/`/g, '``');
      await pool.query(
        `ALTER TABLE documents
         ADD CONSTRAINT \`${constraintName}\`
         FOREIGN KEY (uploaded_by) REFERENCES managers(id)`
      );
    }

    console.log('Database migration applied: documents.uploaded_by nullable');
  }

  const [studentForeignKeys] = await pool.query(
    `SELECT CONSTRAINT_NAME
     FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'documents'
       AND COLUMN_NAME = 'uploaded_by_student'
       AND REFERENCED_TABLE_NAME = 'students'`
  );

  if (studentForeignKeys.length === 0) {
    await pool.query(
      `ALTER TABLE documents
       ADD CONSTRAINT fk_document_student
       FOREIGN KEY (uploaded_by_student) REFERENCES students(id) ON DELETE SET NULL`
    );
    console.log('Database migration applied: documents.fk_document_student');
  }
};

// Start Server after applying required schema updates
const startServer = async () => {
  try {
    await ensureProgressOverrideColumn();
    await ensureManagerRegistrationRequestsTable();
    await ensureStudentDocumentSubmissionSchema();
  } catch (error) {
    console.error('Database schema initialization failed:', error);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(` Academic Project Monitoring System Backend (MySQL)   `);
    console.log(` Organization: Webdroid                                 `);
    console.log(` Server active on: http://localhost:${PORT}             `);
    console.log(` Health check:     http://localhost:${PORT}/api/health `);
    console.log(`=======================================================`);
  });
};

startServer();
