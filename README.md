# Project Management & Academic Project Monitoring System

**Organization**: Webdroid Edutech LLP  
**Specification**: Software Requirements Specification (SRS v1.0 Compliant)  
**Architecture**: React 18 + Vite, Tailwind CSS, Lucide Icons, Recharts, jsPDF, Node.js + Express.js, MySQL (`academic_project_management`), JWT, bcryptjs, Multer.

---

## 🎯 System Overview

A centralized academic project management and monitoring platform designed for higher education review boards, allowing enrolled students to register projects, assemble teams, view manager-vetted progress, make UPI fee payments, upload verification proofs, and download accredited thesis and IEEE research paper templates.

### Two Role Ecosystem:
1. **Project Review Board Manager**: Complete administrative authority over student directories, project approvals/rejections, modification requests, UPI configuration, manual payment verification, milestone progression, project documents, academic templates, reports, and non-repudiation audit logs. Strictly one active manager account is supported.
2. **Student**: Register student accounts, register multi-member projects, designate team leaders, track approval status and Review Board remarks, scan dynamic UPI QR codes, submit 12-digit UTR payment confirmations, download project documents, and access thesis and paper formatting guides.

---

## 🗄️ Database Architecture (MySQL `academic_project_management`)

The database is fully normalized with `InnoDB` engine, foreign keys, cascade/restrict rules, and indexes across 16 tables:

1. `managers` — Single Review Board manager account (`Dr. Vikram Seth`).
2. `students` — Registered students across colleges and departments.
3. `projects` — Registered academic projects with unique `PRJ-xxxx` IDs, approval states, and financial balances.
4. `project_members` — Dynamic team member roster per project.
5. `milestones` — 9 standard lifecycle stages with weighted progress values.
6. `payments` — Individual UPI transactions with unique 12-digit UTR numbers and screenshots.
7. `upi_settings` — Official merchant UPI ID and account display parameters.
8. `documents` — Project-specific private documents repository.
9. `academic_templates` — Accredited Thesis & IEEE research paper formatting templates (DOCX & PDF).
10. `notifications` — In-app notification center for all SRS event triggers.
11. `activity_logs` — Non-repudiation audit trail for project, milestone, and payment decisions.
12. `password_reset_tokens` — Cryptographic single-use password recovery tokens.
13. `payment_adjustments` — Manager-authorized fee waivers, discounts, refunds, and penalties.
14. `document_download_logs` — Student document download tracking.
15. `project_status_history` — Complete project lifecycle state transitions audit.
16. `manager_announcements` — Administrative bulletin notices for students.

---

## 📁 Project Directory Structure

```
academic-project-system/
├── backend/
│   ├── config/
│   │   └── db.js                 # MySQL connection pool (academic_project_management)
│   ├── controllers/
│   │   ├── approvalController.js     # Manager approvals, rejections, fee configuration
│   │   ├── authController.js         # Student registration, JWT login, token password reset
│   │   ├── documentController.js     # Project document upload, download & audit logs
│   │   ├── milestoneController.js    # Formula-based progress & manual overrides
│   │   ├── notificationController.js # In-app notification center
│   │   ├── paymentController.js      # Dynamic UPI QR, UTR verification, adjustments
│   │   ├── projectController.js      # Project registration, dynamic teams, submission lock
│   │   ├── reportController.js       # Dashboard analytics, project/payment/revenue reports
│   │   ├── studentController.js      # Manager student directory with project counts
│   │   └── templateController.js     # Thesis & research paper template downloads
│   ├── database/
│   │   ├── schema.sql            # MySQL DDL for all 16 relational tables
│   │   └── seed.js               # Database seeding script (pre-seeded manager & student)
│   ├── middleware/
│   │   ├── auth.js               # JWT verification & role authorization
│   │   └── upload.js             # Multer upload configuration with MIME validation
│   ├── routes/                   # Modular REST routes
│   ├── uploads/                  # Private file storage (documents, payments, templates)
│   ├── .env                      # Database configuration & JWT secrets
│   ├── package.json
│   ├── server.js                 # Express server entry point (Port 5000)
│   ├── test_phase1_2.js          # Extended API test suite
│   └── test_phase3_7.js          # Deep workflow integration test suite
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── DynamicQRCode.jsx # Dynamic UPI QR code component
│   │   │   ├── Modal.jsx         # Accessible dialog modal
│   │   │   ├── Navbar.jsx        # Header with notification bell & profile dropdown
│   │   │   ├── ProgressBar.jsx   # Visual progress indicator
│   │   │   ├── ReceiptModal.jsx  # jsPDF printable payment receipt
│   │   │   ├── Sidebar.jsx       # Responsive navigation (Manager vs Student)
│   │   │   ├── StatusBadge.jsx   # Color-coded badge (Approved, Pending, etc.)
│   │   │   └── Toast.jsx         # Custom in-app alert toasts
│   │   ├── context/
│   │   │   ├── AuthContext.jsx   # JWT state & user persistence
│   │   │   └── NotificationContext.jsx # Real-time in-app notification context
│   │   ├── pages/
│   │   │   ├── public/           # Welcome Home page, About the Platform
│   │   │   ├── auth/             # Student Login, Manager Login, Register, Forgot/Reset
│   │   │   ├── manager/          # Dashboard, Approvals, Projects, Payments, Documents, Templates, Reports, Student Directory, Activity Logs
│   │   │   └── student/          # Dashboard, Register Project, My Projects, UPI Payments, Documents, Resource Center, Profile
│   │   ├── services/
│   │   │   └── api.js            # Axios client with JWT bearer interceptors
│   │   ├── App.jsx               # React Router with role-based ProtectedRoute guards
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── tailwind.config.js        # Professional color palette (Dark Navy, Emerald, Amber, Rose)
│   └── vite.config.js
│
├── test_system.js                # Master end-to-end integration test
└── README.md                     # Documentation & setup guide
```

---

## ⚡ Quick Start & Setup Instructions

### 1. Prerequisites
- **Node.js**: v18 or higher (v24 supported)
- **MySQL Server**: Running on `localhost:3306` (e.g., via XAMPP MySQL or MySQL Service)

### 2. Database Initialization
```bash
# In MySQL CLI, phpMyAdmin, or MySQL Workbench:
# Option A: Import the complete SQL dump directly:
mysql -u root < academic_project_management.sql
# (or import backend/database/academic_project_management.sql)

# Option B: Re-run seed script to re-seed demo accounts:
cd backend
node database/seed.js
```

### 3. Run Backend (Port 5000)
```bash
cd backend
npm install
npm start
```
*Health Check*: `http://localhost:5000/api/health`

### 4. Run Frontend (Port 5173)
```bash
cd frontend
npm install
npm run dev
```
*Web Portal*: Open `http://localhost:5173` in your browser.

---

## 🔐 Pre-Provisioned Demo Credentials

| Role | Email Address | Password | Details |
|---|---|---|---|
| **Project Review Board Manager** | `manager@academicportal.com` | `Manager@2026` | Head of Project Review Board |
| **Sample Student Candidate** | `rahul.sharma@college.edu` | `Student@2026` | Final Year, Indian Institute of Tech |

*(Use the 1-click **Auto-fill** buttons on the respective login screens for instant access).*

---

## 🧪 Automated Testing

Run the automated integration test suites directly against the running backend:

```bash
# Master end-to-end integration test (10 workflows):
node test_system.js

# Phase 1 & 2 extended endpoints test:
node backend/test_phase1_2.js

# Phase 3 to 7 workflows (Approvals, Adjustments, Reports):
node backend/test_phase3_7.js
```

---

## 📜 Business Rules Enforced

1. **Submission Freezing**: When a project is pending or under review, student edits are locked. Modifications are unlocked only when the Manager formally issues "Changes Requested".
2. **Zero-Trust UPI Verification**: Viewing or opening a QR is never proof of payment. Only transactions verified by the Manager reduce the outstanding balance.
3. **Anti-Duplicate UTR Protection**: Submitting an existing UPI transaction ID is rejected with HTTP 400.
4. **Mathematical Milestone Progress**:  
   $$\text{Progress (\%)} = \left(\frac{\sum \text{Completed Milestone Weights}}{\sum \text{All Milestone Weights}}\right) \times 100$$
5. **Accurate Financial Balance**:  
   $$\text{Remaining Balance} = \text{Total Fees} + \text{Penalties} - \text{Discounts/Waivers} - \text{Verified Payments}$$
