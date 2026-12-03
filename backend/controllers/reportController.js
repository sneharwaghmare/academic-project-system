const pool = require('../config/db');

// Manager Dashboard Analytics (SRS 3.9)
const getManagerDashboardStats = async (req, res) => {
  try {
    // 1. Total Registered Students
    const [studentsCount] = await pool.query('SELECT COUNT(*) as count FROM students');

    // 2. Project counts by status
    const [projectStats] = await pool.query(`
      SELECT 
        COUNT(*) as total_projects,
        SUM(CASE WHEN approval_status IN ('Pending', 'Under Review', 'Changes Requested') THEN 1 ELSE 0 END) as pending_approvals,
        SUM(CASE WHEN approval_status = 'Approved' THEN 1 ELSE 0 END) as approved_projects,
        SUM(CASE WHEN approval_status = 'In Progress' THEN 1 ELSE 0 END) as in_progress_projects,
        SUM(CASE WHEN approval_status = 'Completed' THEN 1 ELSE 0 END) as completed_projects,
        SUM(CASE WHEN approval_status = 'Rejected' THEN 1 ELSE 0 END) as rejected_projects,
        SUM(CASE WHEN approval_status = 'Changes Requested' THEN 1 ELSE 0 END) as changes_requested_projects,
        COALESCE(SUM(total_fees), 0) as grand_total_fees,
        COALESCE(SUM(verified_paid_amount), 0) as total_verified_revenue,
        COALESCE(SUM(remaining_amount), 0) as total_outstanding_balances
      FROM projects
    `);

    // 3. Payment verification queue count
    const [paymentStats] = await pool.query(`
      SELECT 
        COUNT(*) as total_payments,
        SUM(CASE WHEN payment_status = 'Pending Verification' THEN 1 ELSE 0 END) as pending_payment_verification,
        COALESCE(SUM(CASE WHEN payment_status = 'Pending Verification' THEN amount ELSE 0 END), 0) as pending_verification_amount,
        COALESCE(SUM(CASE WHEN payment_status = 'Verified' THEN amount ELSE 0 END), 0) as verified_revenue
      FROM payments
    `);

    // Charts Data:
    // A. Projects by Approval Status
    const [statusDistribution] = await pool.query(`
      SELECT approval_status as name, COUNT(*) as value
      FROM projects
      GROUP BY approval_status
    `);

    // B. Projects by College (Top 7)
    const [collegeDistribution] = await pool.query(`
      SELECT college as name, COUNT(*) as count
      FROM projects
      GROUP BY college
      ORDER BY count DESC
      LIMIT 7
    `);

    // C. Monthly Verified Payments (Last 6 Months)
    const [monthlyPayments] = await pool.query(`
      SELECT 
        DATE_FORMAT(verified_at, '%b %Y') as month,
        DATE_FORMAT(verified_at, '%Y-%m') as sort_key,
        COALESCE(SUM(amount), 0) as amount
      FROM payments
      WHERE payment_status = 'Verified' AND verified_at IS NOT NULL
      GROUP BY sort_key, month
      ORDER BY sort_key ASC
      LIMIT 6
    `);

    // D. Projects by Category
    const [categoryDistribution] = await pool.query(`
      SELECT category as name, COUNT(*) as count
      FROM projects
      GROUP BY category
      ORDER BY count DESC
    `);

    // Recent 10 Activities
    const [recentActivities] = await pool.query(`
      SELECT al.*, p.project_code, p.project_name
      FROM activity_logs al
      LEFT JOIN projects p ON al.project_id = p.id
      ORDER BY al.id DESC
      LIMIT 10
    `);

    return res.json({
      success: true,
      cards: {
        total_students: studentsCount[0].count,
        total_projects: projectStats[0].total_projects || 0,
        pending_approvals: projectStats[0].pending_approvals || 0,
        approved_projects: projectStats[0].approved_projects || 0,
        in_progress_projects: projectStats[0].in_progress_projects || 0,
        completed_projects: projectStats[0].completed_projects || 0,
        rejected_projects: projectStats[0].rejected_projects || 0,
        total_verified_revenue: parseFloat(paymentStats[0].verified_revenue || projectStats[0].total_verified_revenue || 0),
        pending_payment_verification: paymentStats[0].pending_payment_verification || 0,
        pending_verification_amount: parseFloat(paymentStats[0].pending_verification_amount || 0),
        total_outstanding_balances: parseFloat(projectStats[0].total_outstanding_balances || 0)
      },
      charts: {
        statusDistribution,
        collegeDistribution,
        monthlyPayments,
        categoryDistribution
      },
      recentActivities
    });
  } catch (error) {
    console.error('Manager Stats Error:', error);
    return res.status(500).json({ success: false, message: 'Server error retrieving manager dashboard analytics.' });
  }
};

// Student Dashboard Analytics (SRS 3.9)
const getStudentDashboardStats = async (req, res) => {
  try {
    const studentId = req.user.id;

    const [projectSummary] = await pool.query(`
      SELECT 
        COUNT(*) as total_projects,
        SUM(CASE WHEN approval_status = 'Approved' THEN 1 ELSE 0 END) as approved_projects,
        SUM(CASE WHEN approval_status = 'Pending' THEN 1 ELSE 0 END) as pending_projects,
        COALESCE(AVG(progress_percentage), 0) as current_project_progress,
        COALESCE(SUM(total_fees), 0) as total_project_fees,
        COALESCE(SUM(verified_paid_amount), 0) as verified_payments,
        COALESCE(SUM(remaining_amount), 0) as remaining_balance
      FROM projects
      WHERE student_id = ?
    `, [studentId]);

    const [myProjects] = await pool.query(`
      SELECT p.*
      FROM projects p
      WHERE p.student_id = ?
      ORDER BY p.id DESC
    `, [studentId]);

    const [recentActivity] = await pool.query(`
      SELECT al.*, p.project_code, p.project_name
      FROM activity_logs al
      JOIN projects p ON al.project_id = p.id
      WHERE p.student_id = ?
      ORDER BY al.id DESC
      LIMIT 8
    `, [studentId]);

    const [recentDocs] = await pool.query(`
      SELECT d.*, p.project_code
      FROM documents d
      JOIN projects p ON d.project_id = p.id
      WHERE p.student_id = ?
      ORDER BY d.id DESC
      LIMIT 5
    `, [studentId]);

    const [announcements] = await pool.query(`
      SELECT title, message, created_at
      FROM notifications
      WHERE (recipient_role = 'student' AND (recipient_id = ? OR recipient_id IS NULL))
      ORDER BY id DESC
      LIMIT 5
    `, [studentId]);

    return res.json({
      success: true,
      cards: {
        total_registered_projects: projectSummary[0].total_projects || 0,
        approved_projects: projectSummary[0].approved_projects || 0,
        pending_projects: projectSummary[0].pending_projects || 0,
        current_project_progress: Math.round(projectSummary[0].current_project_progress || 0),
        total_project_fees: parseFloat(projectSummary[0].total_project_fees || 0),
        verified_payments: parseFloat(projectSummary[0].verified_payments || 0),
        remaining_balance: parseFloat(projectSummary[0].remaining_balance || 0)
      },
      myProjects,
      recentActivity,
      recentDocs,
      announcements
    });
  } catch (error) {
    console.error('Student Stats Error:', error);
    return res.status(500).json({ success: false, message: 'Server error retrieving student dashboard data.' });
  }
};

// Section 14 Reports Endpoints:
const getProjectsReport = async (req, res) => {
  try {
    const { status, college, from_date, to_date } = req.query;
    let query = `
      SELECT p.*, s.full_name as student_name, s.email as student_email
      FROM projects p
      JOIN students s ON p.student_id = s.id
      WHERE 1=1
    `;
    const params = [];
    if (status && status !== 'all') {
      query += ' AND p.approval_status = ?';
      params.push(status);
    }
    if (college && college !== 'all') {
      query += ' AND p.college = ?';
      params.push(college);
    }
    if (from_date) {
      query += ' AND DATE(p.created_at) >= ?';
      params.push(from_date);
    }
    if (to_date) {
      query += ' AND DATE(p.created_at) <= ?';
      params.push(to_date);
    }
    query += ' ORDER BY p.id DESC';

    const [projects] = await pool.query(query, params);
    return res.json({ success: true, count: projects.length, projects });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const getPaymentsReport = async (req, res) => {
  try {
    const { status, from_date, to_date } = req.query;
    let query = `
      SELECT p.*, pr.project_code, pr.project_name, pr.college, s.full_name as student_name, s.email as student_email, m.full_name as verified_by_name
      FROM payments p
      JOIN projects pr ON p.project_id = pr.id
      JOIN students s ON p.student_id = s.id
      LEFT JOIN managers m ON p.verified_by = m.id
      WHERE 1=1
    `;
    const params = [];
    if (status && status !== 'all') {
      query += ' AND p.payment_status = ?';
      params.push(status);
    }
    if (from_date) {
      query += ' AND DATE(p.submitted_at) >= ?';
      params.push(from_date);
    }
    if (to_date) {
      query += ' AND DATE(p.submitted_at) <= ?';
      params.push(to_date);
    }
    query += ' ORDER BY p.id DESC';

    const [payments] = await pool.query(query, params);
    return res.json({ success: true, count: payments.length, payments });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const getRevenueReport = async (req, res) => {
  try {
    const [monthly] = await pool.query(`
      SELECT 
        DATE_FORMAT(verified_at, '%Y-%m') as month_key,
        DATE_FORMAT(verified_at, '%M %Y') as month_name,
        COUNT(id) as transaction_count,
        COALESCE(SUM(amount), 0) as total_revenue
      FROM payments
      WHERE payment_status = 'Verified' AND verified_at IS NOT NULL
      GROUP BY month_key, month_name
      ORDER BY month_key ASC
    `);

    const [collegeWise] = await pool.query(`
      SELECT 
        pr.college,
        COUNT(DISTINCT pr.id) as project_count,
        COALESCE(SUM(p.amount), 0) as total_verified_amount
      FROM payments p
      JOIN projects pr ON p.project_id = pr.id
      WHERE p.payment_status = 'Verified'
      GROUP BY pr.college
      ORDER BY total_verified_amount DESC
    `);

    return res.json({ success: true, monthly, collegeWise });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Export Projects CSV
const exportProjectsCsv = async (req, res) => {
  try {
    const [projects] = await pool.query(`
      SELECT p.project_code, p.project_name, p.category, p.technology, p.college, p.department,
             p.academic_year, p.team_leader_name, p.member_count, p.approval_status,
             p.progress_percentage, p.total_fees, p.verified_paid_amount, p.remaining_amount,
             p.payment_status, p.created_at
      FROM projects p
      ORDER BY p.id DESC
    `);

    let csv = 'Project ID,Project Name,Category,Technology,College,Department,Academic Year,Team Leader,Members,Status,Progress %,Total Fees,Verified Paid,Remaining,Payment Status,Submitted At\n';
    for (const p of projects) {
      csv += `"${p.project_code}","${(p.project_name||'').replace(/"/g, '""')}","${p.category}","${p.technology}","${p.college}","${p.department}","${p.academic_year}","${p.team_leader_name}",${p.member_count},"${p.approval_status}",${p.progress_percentage},${p.total_fees},${p.verified_paid_amount},${p.remaining_amount},"${p.payment_status}","${p.created_at}"\n`;
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="Academic_Projects_Report.csv"');
    return res.send(csv);
  } catch (error) {
    console.error('Export CSV Error:', error);
    return res.status(500).json({ success: false, message: 'Server error exporting projects report.' });
  }
};

// Export Payments CSV
const exportPaymentsCsv = async (req, res) => {
  try {
    const [payments] = await pool.query(`
      SELECT p.id, pr.project_code, pr.project_name, s.full_name as student_name,
             p.amount, p.payment_method, p.upi_transaction_id, p.payment_status,
             p.submitted_at, p.verified_at, p.verification_remarks
      FROM payments p
      JOIN projects pr ON p.project_id = pr.id
      JOIN students s ON p.student_id = s.id
      ORDER BY p.id DESC
    `);

    let csv = 'Payment ID,Project Code,Project Name,Student Name,Amount (INR),Method,UPI UTR / Txn ID,Status,Submitted At,Verified At,Verification Remarks\n';
    for (const p of payments) {
      csv += `${p.id},"${p.project_code}","${(p.project_name||'').replace(/"/g, '""')}","${p.student_name}",${p.amount},"${p.payment_method}","${p.upi_transaction_id}","${p.payment_status}","${p.submitted_at}","${p.verified_at||''}","${(p.verification_remarks||'').replace(/"/g, '""')}"\n`;
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="UPI_Payments_Report.csv"');
    return res.send(csv);
  } catch (error) {
    console.error('Export Payments CSV Error:', error);
    return res.status(500).json({ success: false, message: 'Server error exporting payments report.' });
  }
};

module.exports = {
  getManagerDashboardStats,
  getStudentDashboardStats,
  getProjectsReport,
  getPaymentsReport,
  getRevenueReport,
  exportProjectsCsv,
  exportPaymentsCsv
};
