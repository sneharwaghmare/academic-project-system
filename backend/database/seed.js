const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const pool = require('../config/db');

// Ensure directories exist
const templatesDir = path.join(__dirname, '..', 'uploads', 'templates');
const docsDir = path.join(__dirname, '..', 'uploads', 'documents');
const paymentDir = path.join(__dirname, '..', 'uploads', 'payments');

[templatesDir, docsDir, paymentDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Helper to create sample downloadable files
const createSampleDoc = (filename, title, content) => {
  const filePath = path.join(templatesDir, filename);
  if (!fs.existsSync(filePath)) {
    const textContent = `========================================================================
PROJECT MANAGEMENT & ACADEMIC PROJECT MONITORING SYSTEM
Organization: Webdroid
Official Resource: ${title}
File: ${filename}
Version: 1.0 (SRS Compliant)
========================================================================

${content}

------------------------------------------------------------------------
Instructions for Students:
1. Adhere strictly to font sizes, margins, and citation styles.
2. Replace all placeholder brackets [ ] with your project details.
3. Upload final draft for Review Board approval prior to bindery.
========================================================================`;
    fs.writeFileSync(filePath, textContent);
  }
  return `/uploads/templates/${filename}`;
};

async function seed() {
  console.log('--- SEEDING WEBDROID ACADEMIC PROJECT MANAGEMENT DATABASE ---');
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Single Project Manager Account (SRS Section 2.1 & 6.2)
    const [existingManager] = await connection.query('SELECT * FROM managers WHERE email = ?', ['manager@academicportal.com']);
    let managerId;
    if (existingManager.length === 0) {
      const managerHash = await bcrypt.hash('Manager@2026', 10);
      const [res] = await connection.query(
        `INSERT INTO managers (full_name, email, password_hash, phone, designation, role)
         VALUES ('Dr. Vikram Seth', 'manager@academicportal.com', ?, '+91 98765 43210', 'Head of Project Review Board', 'manager')`,
        [managerHash]
      );
      managerId = res.insertId;
      console.log('✔ Provisioned Single Manager Account: manager@academicportal.com / Manager@2026');
    } else {
      managerId = existingManager[0].id;
      console.log('✔ Manager Account already present (ID: ' + managerId + ')');
    }

    // 2. Sample Student Account (SRS Section 2.2 & 3.1)
    const [existingStudent] = await connection.query('SELECT * FROM students WHERE email = ?', ['rahul.sharma@college.edu']);
    let studentId;
    if (existingStudent.length === 0) {
      const studentHash = await bcrypt.hash('Student@2026', 10);
      const [res] = await connection.query(
        `INSERT INTO students (full_name, email, password_hash, phone, college, department, academic_year, role)
         VALUES ('Rahul Sharma', 'rahul.sharma@college.edu', ?, '+91 91234 56789', 'Indian Institute of Engineering & Technology', 'Computer Science & Engineering', 'Final Year (2025-2026)', 'student')`,
        [studentHash]
      );
      studentId = res.insertId;
      console.log('✔ Provisioned Student Account: rahul.sharma@college.edu / Student@2026');
    } else {
      studentId = existingStudent[0].id;
    }

    // 3. Official UPI Payment Settings (SRS Section 3.5)
    const [existingUpi] = await connection.query('SELECT * FROM upi_settings LIMIT 1');
    if (existingUpi.length === 0) {
      await connection.query(
        `INSERT INTO upi_settings (upi_id, account_display_name, payment_instructions, is_active)
         VALUES (
           'academicprojects@upi',
           'Academic Project Monitoring Cell - Webdroid',
           'Scan the dynamic QR code with any UPI application (GPay, PhonePe, Paytm, BHIM). Verify the payee name before completing the payment. Save the 12-digit UTR reference ID and screenshot for manager verification.',
           1
         )`
      );
      console.log('✔ Configured Official UPI Settings: academicprojects@upi');
    }

    // 4. Academic Templates Library (SRS Section 3.7)
    await connection.query(
      `DELETE FROM academic_templates
       WHERE title IN (?, ?, ?, ?, ?, ?, ?)`,
      [
        'Project Report Format',
        'Certificate Format',
        'Declaration Format',
        'Acknowledgement Format',
        'Research Paper Template',
        'Abstract Format',
        'Reference Formatting Guide'
      ]
    );
    const templatesList = [
      {
        title: 'Thesis Template',
        category: 'Thesis',
        description: 'Comprehensive graduate and undergraduate thesis format adhering to university formatting standards.',
        docx: 'Thesis_Template_v1.docx',
        pdf: 'Thesis_Template_v1.pdf',
        size: '1.8 MB'
      },
      {
        title: 'IEEE-Style Paper Format',
        category: 'Research Paper',
        description: 'Official IEEE standard conference and journal camera-ready manuscript layout with LaTeX/Word guides.',
        docx: 'IEEE_Paper_Format.docx',
        pdf: 'IEEE_Paper_Format.pdf',
        size: '1.1 MB'
      },
      {
        title: 'General Format',
        category: 'General Format',
        description: 'Standard Academic Format for general project report submission.',
        docx: 'General_Format_Standard_Academic_Format.docx',
        pdf: 'General_Format_Standard_Academic_Format.pdf',
        size: '1.2 MB'
      },
      {
        title: 'Priyadarshini College Project Format',
        category: 'College Format',
        description: 'Project report format prepared for Priyadarshini college submission requirements.',
        docx: 'Priyadarshini_College_Project_Format.docx',
        pdf: 'Priyadarshini_College_Project_Format.pdf',
        size: '1.2 MB'
      },
      {
        title: 'Raisoni College Project Format',
        category: 'College Format',
        description: 'Project report format prepared for Raisoni college submission requirements.',
        docx: 'Raisoni_College_Project_Format.docx',
        pdf: 'Raisoni_College_Project_Format.pdf',
        size: '1.2 MB'
      },
      {
        title: 'Ramdeobaba College Project Format',
        category: 'College Format',
        description: 'Project report format prepared for Ramdeobaba college submission requirements.',
        docx: 'Ramdeobaba_College_Project_Format.docx',
        pdf: 'Ramdeobaba_College_Project_Format.pdf',
        size: '1.2 MB'
      },
      {
        title: 'Cummins College Project Format',
        category: 'College Format',
        description: 'Project report format prepared for Cummins College submission requirements.',
        docx: 'Cummins_College_Project_Format.docx',
        pdf: 'Cummins_College_Project_Format.pdf',
        size: '1.2 MB'
      }
    ];

    for (const t of templatesList) {
      const [exists] = await connection.query('SELECT id FROM academic_templates WHERE title = ?', [t.title]);
      if (exists.length === 0) {
        const docxPath = t.docx ? createSampleDoc(t.docx, t.title, `Official template for ${t.title}. Webdroid Academic Cell.`) : null;
        const pdfPath = t.pdf ? createSampleDoc(t.pdf, t.title, `Official PDF formatting reference for ${t.title}.`) : null;

        await connection.query(
          `INSERT INTO academic_templates (title, category, description, docx_storage_path, pdf_storage_path, file_size, visibility, version)
           VALUES (?, ?, ?, ?, ?, ?, 'public', '1.0')`,
          [t.title, t.category, t.description, docxPath, pdfPath, t.size]
        );
      }
    }
    console.log('✔ Academic Templates & Thesis Library populated');

    // 5. Pre-seed Sample Projects from SRS Table Page 4
    // PRJ-1001: Pending Review
    const [existingProj1] = await connection.query('SELECT id FROM projects WHERE project_code = ?', ['PRJ-1001']);
    if (existingProj1.length === 0) {
      const [p1] = await connection.query(
        `INSERT INTO projects (
          project_code, project_name, description, category, technology,
          college, department, academic_year, student_id, team_leader_name,
          member_count, start_date, expected_completion_date, approval_status,
          progress_percentage, current_stage, total_fees, advance_required,
          verified_paid_amount, remaining_amount, payment_status, manager_remarks
        ) VALUES (
          'PRJ-1001', 'Smart Energy Management System',
          'An IoT and Machine Learning platform to optimize grid electrical consumption and detect power anomalies in academic buildings.',
          'IoT & Embedded Systems', 'Node.js, Python, MQTT, ESP32, React',
          'ABC College of Engineering', 'Electrical & Electronics', '2025-2026',
          ?, 'Rahul Sharma', 3, '2026-01-10', '2026-05-30', 'Pending',
          10.00, 'Project Registration', 15000.00, 5000.00, 0.00, 15000.00, 'Not Paid',
          'Awaiting initial review by Project Review Board'
        )`,
        [studentId]
      );
      const p1Id = p1.insertId;

      await connection.query(
        `INSERT INTO project_members (project_id, student_id, full_name, email, phone, college, department, is_team_leader) VALUES
         (?, ?, 'Rahul Sharma', 'rahul.sharma@college.edu', '+91 91234 56789', 'ABC College of Engineering', 'Electrical & Electronics', 1),
         (?, NULL, 'Sneha Patel', 'sneha.patel@college.edu', '+91 98765 11111', 'ABC College of Engineering', 'Electrical & Electronics', 0),
         (?, NULL, 'Amit Verma', 'amit.verma@college.edu', '+91 98765 22222', 'ABC College of Engineering', 'Electrical & Electronics', 0)`,
        [p1Id, studentId, p1Id, p1Id]
      );

      const milestones1 = [
        ['Project Registration', 10, 'Completed'],
        ['Project Approval', 10, 'Pending'],
        ['Requirement Analysis', 10, 'Pending'],
        ['Design and Planning', 10, 'Pending'],
        ['Development', 25, 'Pending'],
        ['Testing and Validation', 15, 'Pending'],
        ['Documentation', 10, 'Pending'],
        ['Final Submission', 5, 'Pending'],
        ['Project Completion', 5, 'Pending']
      ];
      for (let i = 0; i < milestones1.length; i++) {
        await connection.query(
          `INSERT INTO milestones (project_id, stage_number, title, weight, status) VALUES (?, ?, ?, ?, ?)`,
          [p1Id, i + 1, milestones1[i][0], milestones1[i][1], milestones1[i][2]]
        );
      }
    }

    // PRJ-1002: Approved & Partially Paid (SRS Page 4 & 6)
    const [existingProj2] = await connection.query('SELECT id FROM projects WHERE project_code = ?', ['PRJ-1002']);
    if (existingProj2.length === 0) {
      const [p2] = await connection.query(
        `INSERT INTO projects (
          project_code, project_name, description, category, technology,
          college, department, academic_year, student_id, team_leader_name,
          member_count, start_date, expected_completion_date, approval_status,
          progress_percentage, current_stage, total_fees, advance_required,
          verified_paid_amount, remaining_amount, payment_status, manager_remarks, approved_at
        ) VALUES (
          'PRJ-1002', 'AI Attendance & Automated Monitoring System',
          'Deep learning face recognition and biometric verification platform for university lecture halls.',
          'Artificial Intelligence', 'Python, OpenCV, PyTorch, React, Fastify',
          'XYZ College of Technology', 'Computer Science & Engineering', '2025-2026',
          ?, 'Rahul Sharma', 2, '2026-01-05', '2026-06-15', 'Approved',
          40.00, 'Design and Planning', 15000.00, 5000.00, 5000.00, 10000.00, 'Partially Paid',
          'Project plan and preliminary design verified and approved.', NOW()
        )`,
        [studentId]
      );
      const p2Id = p2.insertId;

      await connection.query(
        `INSERT INTO project_members (project_id, student_id, full_name, email, phone, college, department, is_team_leader) VALUES
         (?, ?, 'Rahul Sharma', 'rahul.sharma@college.edu', '+91 91234 56789', 'XYZ College of Technology', 'Computer Science', 1),
         (?, NULL, 'Kunal Roy', 'kunal.roy@xyz.edu', '+91 97777 44444', 'XYZ College of Technology', 'Computer Science', 0)`,
        [p2Id, studentId, p2Id]
      );

      const milestones2 = [
        ['Project Registration', 10, 'Completed'],
        ['Project Approval', 10, 'Completed'],
        ['Requirement Analysis', 10, 'Completed'],
        ['Design and Planning', 10, 'Completed'],
        ['Development', 25, 'In Progress'],
        ['Testing and Validation', 15, 'Pending'],
        ['Documentation', 10, 'Pending'],
        ['Final Submission', 5, 'Pending'],
        ['Project Completion', 5, 'Pending']
      ];
      for (let i = 0; i < milestones2.length; i++) {
        await connection.query(
          `INSERT INTO milestones (project_id, stage_number, title, weight, status) VALUES (?, ?, ?, ?, ?)`,
          [p2Id, i + 1, milestones2[i][0], milestones2[i][1], milestones2[i][2]]
        );
      }

      // Verified advance payment of ₹5,000 (SRS Page 6 example)
      await connection.query(
        `INSERT INTO payments (
          project_id, student_id, amount, payment_method, upi_transaction_id,
          payment_status, verified_by, verification_remarks, submitted_at, verified_at
        ) VALUES (
          ?, ?, 5000.00, 'UPI', 'UPI/20260115/9988112233',
          'Verified', ?, 'Advance payment of ₹5,000 verified against bank credit transaction.',
          NOW() - INTERVAL 5 DAY, NOW() - INTERVAL 4 DAY
        )`,
        [p2Id, studentId, managerId]
      );

      // Status history
      await connection.query(
        `INSERT INTO project_status_history (project_id, previous_status, new_status, remarks, changed_by) VALUES
         (?, 'Pending', 'Approved', 'Project proposal accepted.', ?)`,
        [p2Id, managerId]
      );

      // Activity logs
      await connection.query(
        `INSERT INTO activity_logs (actor_id, actor_role, project_id, action, previous_value, new_value, description) VALUES
         (?, 'manager', ?, 'PROJECT_APPROVED', 'Pending', 'Approved', 'Project PRJ-1002 approved by Review Board.'),
         (?, 'manager', ?, 'PAYMENT_VERIFIED', 'Pending Verification', 'Verified', 'Advance payment ₹5,000 verified. Balance: ₹10,000.')`,
        [managerId, p2Id, managerId, p2Id]
      );
    }

    // 6. Announcements
    const [existingAnn] = await connection.query('SELECT id FROM manager_announcements LIMIT 1');
    if (existingAnn.length === 0) {
      await connection.query(
        `INSERT INTO manager_announcements (manager_id, title, content, priority) VALUES
         (?, 'Project Proposal Submissions Open for Academic Year 2025-2026', 'All final year and pre-final year teams must submit proposals before the preliminary review deadline. Follow the official IEEE and university guidelines available in the Resource Center.', 'High')`,
        [managerId]
      );
    }

    await connection.commit();
    console.log('✔ All seed data inserted into academic_project_management successfully!');
  } catch (error) {
    await connection.rollback();
    console.error('Seeding Error:', error);
  } finally {
    connection.release();
  }
}

seed().then(() => {
  pool.end();
  process.exit(0);
}).catch(err => {
  console.error(err);
  process.exit(1);
});
