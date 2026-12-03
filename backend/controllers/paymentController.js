const pool = require('../config/db');

const removeBrandSuffixes = (name) => String(name || '')
  .replace(/\s*\bEdutech\b/gi, '')
  .replace(/\s*\bLLP\b/gi, '')
  .replace(/\s{2,}/g, ' ')
  .trim();

// Get UPI Settings
const getUpiSettings = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM upi_settings WHERE is_active = 1 LIMIT 1');
    if (rows.length === 0) {
      return res.json({
        success: true,
        upi_settings: {
          upi_id: 'academicprojects@upi',
          account_display_name: 'Academic Project Monitoring Cell - Webdroid',
          payment_instructions: 'Scan the QR code using any UPI app (GPay, PhonePe, Paytm, BHIM) and enter the exact project fee amount. After paying, submit the 12-digit UPI Reference / UTR Number along with a screenshot of the payment receipt.'
        }
      });
    }
    return res.json({
      success: true,
      upi_settings: {
        ...rows[0],
        account_display_name: removeBrandSuffixes(rows[0].account_display_name)
      }
    });
  } catch (error) {
    console.error('Get UPI Settings Error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching UPI settings.' });
  }
};

// Update UPI Settings (Manager Only)
const updateUpiSettings = async (req, res) => {
  try {
    const { upi_id, account_display_name, payment_instructions } = req.body;
    const displayName = removeBrandSuffixes(account_display_name);

    if (!upi_id || !displayName) {
      return res.status(400).json({ success: false, message: 'UPI ID and Display Name are required.' });
    }

    const [rows] = await pool.query('SELECT id FROM upi_settings LIMIT 1');
    if (rows.length === 0) {
      await pool.query(
        'INSERT INTO upi_settings (upi_id, account_display_name, payment_instructions, is_active) VALUES (?, ?, ?, 1)',
        [upi_id, displayName, payment_instructions || '']
      );
    } else {
      await pool.query(
        'UPDATE upi_settings SET upi_id = ?, account_display_name = ?, payment_instructions = ? WHERE id = ?',
        [upi_id, displayName, payment_instructions || '', rows[0].id]
      );
    }

    return res.json({ success: true, message: 'Official UPI settings updated successfully.' });
  } catch (error) {
    console.error('Update UPI Settings Error:', error);
    return res.status(500).json({ success: false, message: 'Server error updating UPI settings.' });
  }
};

// Generate Dynamic UPI Payment URI & Data (SRS 3.5)
const getPaymentInfoForProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const [projects] = await pool.query('SELECT * FROM projects WHERE id = ?', [projectId]);
    if (projects.length === 0) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const project = projects[0];

    // Get active UPI settings
    const [upiRows] = await pool.query('SELECT * FROM upi_settings WHERE is_active = 1 LIMIT 1');
    const upiConfig = upiRows.length > 0
      ? {
          ...upiRows[0],
          account_display_name: removeBrandSuffixes(upiRows[0].account_display_name)
        }
      : {
          upi_id: 'academicprojects@upi',
          account_display_name: 'Academic Project Monitoring Cell - Webdroid'
        };

    // Fetch existing payment transactions
    const [payments] = await pool.query(
      `SELECT p.*, s.full_name as student_name, m.full_name as verified_by_name
       FROM payments p
       LEFT JOIN students s ON p.student_id = s.id
       LEFT JOIN managers m ON p.verified_by = m.id
       WHERE p.project_id = ?
       ORDER BY p.id DESC`,
      [projectId]
    );

    const remainingAmount = Math.max(0, Number(project.remaining_amount) || 0);
    const pendingAmount = payments.reduce(
      (total, payment) => payment.payment_status === 'Pending Verification'
        ? total + (Number(payment.amount) || 0)
        : total,
      0
    );
    const availableAmount = Math.max(0, Number((remainingAmount - pendingAmount).toFixed(2)));
    const advanceRequired = Number(project.advance_required) || 0;
    const amountToPay = Number(project.verified_paid_amount) === 0 && advanceRequired > 0
      ? Math.min(advanceRequired, availableAmount)
      : availableAmount;

    // Standard NPCI UPI URI Scheme
    // upi://pay?pa=<UPI_ID>&pn=<NAME>&am=<AMOUNT>&tn=<NOTE>&cu=INR
    const encodedName = encodeURIComponent(upiConfig.account_display_name);
    const encodedNote = encodeURIComponent(`Fee for ${project.project_code}`);
    const upiUri = `upi://pay?pa=${upiConfig.upi_id}&pn=${encodedName}&am=${amountToPay}&tn=${encodedNote}&cu=INR`;

    // Fetch adjustments
    const [adjustments] = await pool.query(
      `SELECT a.*, m.full_name as recorded_by_name
       FROM payment_adjustments a
       LEFT JOIN managers m ON a.recorded_by = m.id
       WHERE a.project_id = ?
       ORDER BY a.id DESC`,
      [projectId]
    );

    return res.json({
      success: true,
      project: {
        id: project.id,
        project_code: project.project_code,
        project_name: project.project_name,
        total_fees: project.total_fees,
        advance_required: project.advance_required,
        verified_paid_amount: project.verified_paid_amount,
        remaining_amount: project.remaining_amount,
        payment_status: project.payment_status
      },
      upi_settings: upiConfig,
      amountToPay,
      availableAmount,
      upiUri,
      payments,
      adjustments
    });
  } catch (error) {
    console.error('Get Payment Info Error:', error);
    return res.status(500).json({ success: false, message: 'Server error retrieving payment details.' });
  }
};

// Student Submits Payment Proof (SRS 3.5 Workflow Step 4)
const submitPayment = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const studentId = req.user.id;
    const { project_id, amount, upi_transaction_id, payment_method } = req.body;

    if (!project_id || !amount || !upi_transaction_id) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Project ID, payment amount, and UPI Transaction Reference ID (UTR) are required.' });
    }

    const payAmount = Number(amount);
    if (!Number.isFinite(payAmount) || payAmount <= 0) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Please enter a valid positive payment amount.' });
    }

    const [projects] = await connection.query('SELECT * FROM projects WHERE id = ? FOR UPDATE', [project_id]);
    if (projects.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const project = projects[0];
    if (Number(project.student_id) !== Number(studentId)) {
      await connection.rollback();
      return res.status(403).json({ success: false, message: 'You can only submit payments for your own project.' });
    }

    const [pendingPayments] = await connection.query(
      `SELECT COALESCE(SUM(amount), 0) AS pending_amount
       FROM payments
       WHERE project_id = ? AND payment_status = 'Pending Verification'`,
      [project_id]
    );
    const remainingAmount = Math.max(0, Number(project.remaining_amount) || 0);
    const pendingAmount = Number(pendingPayments[0].pending_amount) || 0;
    const availableAmount = Math.max(0, Number((remainingAmount - pendingAmount).toFixed(2)));

    if (payAmount > availableAmount) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: `Payment amount cannot exceed the available balance of ₹${availableAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.`
      });
    }

    // Critical payment rule #5: Duplicate UPI transaction IDs must be flagged!
    const [existingTx] = await connection.query('SELECT id, project_id, payment_status FROM payments WHERE upi_transaction_id = ?', [upi_transaction_id.trim()]);
    if (existingTx.length > 0) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: `Duplicate UPI Transaction ID "${upi_transaction_id.trim()}"! This transaction ID has already been submitted in the system. Duplicate submission is strictly prohibited.`
      });
    }

    let screenshotPath = null;
    if (req.file) {
      screenshotPath = `/uploads/payments/${req.file.filename}`;
    }

    const [paymentResult] = await connection.query(
      `INSERT INTO payments (
        project_id, student_id, amount, payment_method, upi_transaction_id,
        payment_screenshot, payment_status
      ) VALUES (?, ?, ?, ?, ?, ?, 'Pending Verification')`,
      [project_id, studentId, payAmount, payment_method || 'UPI', upi_transaction_id.trim(), screenshotPath]
    );

    if (project.payment_status === 'Not Paid') {
      await connection.query("UPDATE projects SET payment_status = 'Pending Verification' WHERE id = ?", [project_id]);
    }

    // Activity log
    await connection.query(
      `INSERT INTO activity_logs (actor_id, actor_role, project_id, action, new_value, description)
       VALUES (?, 'student', ?, 'PAYMENT_SUBMITTED', ?, ?)`,
      [
        studentId,
        project_id,
        `₹${payAmount} (UTR: ${upi_transaction_id.trim()})`,
        `Student submitted payment proof of ₹${payAmount.toLocaleString()} with UTR "${upi_transaction_id.trim()}". Status: Pending Verification.`
      ]
    );

    // Notify Project Manager
    await connection.query(
      `INSERT INTO notifications (recipient_role, project_id, title, message, type)
       VALUES ('manager', ?, 'New Payment Submitted for Verification', ?, 'payment')`,
      [
        project_id,
        `Payment of ₹${payAmount.toLocaleString()} submitted for project "${project.project_name}" (${project.project_code}) by student. UTR: ${upi_transaction_id.trim()}. Please verify.`
      ]
    );

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: 'Payment proof submitted successfully! It is now pending manual verification by the Project Manager.',
      payment_id: paymentResult.insertId
    });
  } catch (error) {
    await connection.rollback();
    console.error('Submit Payment Error:', error);
    return res.status(500).json({ success: false, message: 'Server error submitting payment proof.' });
  } finally {
    connection.release();
  }
};

// Manager Verifies or Rejects Payment (SRS 3.5 Workflow Step 5, 6a, 6b)
const verifyPayment = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const managerId = req.user.id;
    const { paymentId } = req.params;
    const { action, verification_remarks, rejection_reason } = req.body;

    const [payments] = await connection.query('SELECT * FROM payments WHERE id = ?', [paymentId]);
    if (payments.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Payment record not found.' });
    }

    const payment = payments[0];
    const projectId = payment.project_id;

    const [projects] = await connection.query('SELECT * FROM projects WHERE id = ?', [projectId]);
    if (projects.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Associated project not found.' });
    }

    const project = projects[0];

    if (action === 'verify') {
      await connection.query(
        `UPDATE payments SET
          payment_status = 'Verified',
          verified_by = ?,
          verification_remarks = ?,
          verified_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [managerId, verification_remarks || 'Transaction verified and matched in official bank account.', paymentId]
      );

      // Recalculate verified paid amount
      const [sumRows] = await connection.query(
        `SELECT COALESCE(SUM(amount), 0) as total_verified
         FROM payments
         WHERE project_id = ? AND payment_status = 'Verified'`,
        [projectId]
      );

      // Consider adjustments if any
      const [adjRows] = await connection.query(
        `SELECT 
          COALESCE(SUM(CASE WHEN adjustment_type IN ('Waiver', 'Discount') THEN amount ELSE 0 END), 0) as total_discounts,
          COALESCE(SUM(CASE WHEN adjustment_type = 'Penalty' THEN amount ELSE 0 END), 0) as total_penalties
         FROM payment_adjustments WHERE project_id = ?`,
        [projectId]
      );

      const totalVerified = parseFloat(sumRows[0].total_verified);
      const totalFees = parseFloat(project.total_fees);
      const totalDiscounts = parseFloat(adjRows[0]?.total_discounts || 0);
      const totalPenalties = parseFloat(adjRows[0]?.total_penalties || 0);

      const remainingBalance = Math.max(0, totalFees + totalPenalties - totalDiscounts - totalVerified);

      let newPaymentStatus = 'Partially Paid';
      if (remainingBalance <= 0 && totalFees > 0) {
        newPaymentStatus = 'Fully Paid';
      } else if (totalVerified === 0) {
        newPaymentStatus = 'Not Paid';
      }

      await connection.query(
        `UPDATE projects SET
          verified_paid_amount = ?,
          remaining_amount = ?,
          payment_status = ?
         WHERE id = ?`,
        [totalVerified, remainingBalance, newPaymentStatus, projectId]
      );

      // Audit Log
      await connection.query(
        `INSERT INTO activity_logs (actor_id, actor_role, project_id, action, previous_value, new_value, description)
         VALUES (?, 'manager', ?, 'PAYMENT_VERIFIED', 'Pending Verification', 'Verified', ?)`,
        [
          managerId,
          projectId,
          `Manager verified payment of ₹${payment.amount.toLocaleString()} (UTR: ${payment.upi_transaction_id}). Verified total: ₹${totalVerified.toLocaleString()}. Balance: ₹${remainingBalance.toLocaleString()}.`
        ]
      );

      // Notification to student
      await connection.query(
        `INSERT INTO notifications (recipient_role, recipient_id, project_id, title, message, type)
         VALUES ('student', ?, ?, 'Payment Verified Successfully! 💳', ?, 'payment')`,
        [
          payment.student_id,
          projectId,
          `Your payment of ₹${payment.amount.toLocaleString()} (UTR: ${payment.upi_transaction_id}) has been verified. Remaining project balance: ₹${remainingBalance.toLocaleString()}.`
        ]
      );

      await connection.commit();
      return res.json({
        success: true,
        message: 'Payment has been successfully verified and project financial balance updated.',
        verified_paid_amount: totalVerified,
        remaining_amount: remainingBalance,
        payment_status: newPaymentStatus
      });

    } else if (action === 'reject') {
      const reason = rejection_reason || verification_remarks;
      if (!reason) {
        await connection.rollback();
        return res.status(400).json({ success: false, message: 'A rejection reason is mandatory when declining a payment submission.' });
      }

      await connection.query(
        `UPDATE payments SET
          payment_status = 'Rejected',
          verified_by = ?,
          verification_remarks = ?,
          verified_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [managerId, reason, paymentId]
      );

      const [pendingCheck] = await connection.query(
        `SELECT COUNT(*) as count FROM payments WHERE project_id = ? AND payment_status = 'Pending Verification'`,
        [projectId]
      );

      if (pendingCheck[0].count === 0 && project.verified_paid_amount === 0) {
        await connection.query("UPDATE projects SET payment_status = 'Rejected' WHERE id = ?", [projectId]);
      }

      // Audit Log
      await connection.query(
        `INSERT INTO activity_logs (actor_id, actor_role, project_id, action, previous_value, new_value, description)
         VALUES (?, 'manager', ?, 'PAYMENT_REJECTED', 'Pending Verification', 'Rejected', ?)`,
        [
          managerId,
          projectId,
          `Manager rejected payment of ₹${payment.amount.toLocaleString()} (UTR: ${payment.upi_transaction_id}). Reason: ${reason}`
        ]
      );

      // Notification to student
      await connection.query(
        `INSERT INTO notifications (recipient_role, recipient_id, project_id, title, message, type)
         VALUES ('student', ?, ?, 'Payment Verification Failed / Rejected', ?, 'payment')`,
        [
          payment.student_id,
          projectId,
          `Your payment submission of ₹${payment.amount.toLocaleString()} (UTR: ${payment.upi_transaction_id}) was rejected by the manager. Reason: ${reason}. Please resubmit with correct details.`
        ]
      );

      await connection.commit();
      return res.json({
        success: true,
        message: 'Payment submission marked as rejected. Student has been notified to resubmit.',
        payment_status: 'Rejected'
      });

    } else {
      await connection.rollback();
      return res.status(400).json({ success: false, message: "Invalid action. Must be 'verify' or 'reject'." });
    }
  } catch (error) {
    await connection.rollback();
    console.error('Verify Payment Error:', error);
    return res.status(500).json({ success: false, message: 'Server error verifying payment.' });
  } finally {
    connection.release();
  }
};

// Manager: Get Pending Verification Payments
const getPendingPayments = async (req, res) => {
  try {
    const [payments] = await pool.query(
      `SELECT p.*, pr.project_code, pr.project_name, pr.college, s.full_name as student_name, s.email as student_email
       FROM payments p
       JOIN projects pr ON p.project_id = pr.id
       JOIN students s ON p.student_id = s.id
       WHERE p.payment_status = 'Pending Verification'
       ORDER BY p.id ASC`
    );
    return res.json({ success: true, count: payments.length, payments });
  } catch (error) {
    console.error('Get Pending Payments Error:', error);
    return res.status(500).json({ success: false, message: 'Server error retrieving pending verification payments.' });
  }
};

// Manager: Record Payment Adjustment (Table 13: payment_adjustments)
const recordAdjustment = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const managerId = req.user.id;
    const { project_id, amount, adjustment_type, reason } = req.body;

    if (!project_id || amount === undefined || !adjustment_type || !reason) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Project ID, amount, adjustment type (Waiver, Discount, Refund, Penalty, Other), and reason are required.' });
    }

    const adjAmount = parseFloat(amount);
    if (isNaN(adjAmount) || adjAmount <= 0) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Adjustment amount must be a positive number.' });
    }

    const [projects] = await connection.query('SELECT * FROM projects WHERE id = ?', [project_id]);
    if (projects.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const project = projects[0];

    const [result] = await connection.query(
      `INSERT INTO payment_adjustments (project_id, amount, adjustment_type, reason, recorded_by)
       VALUES (?, ?, ?, ?, ?)`,
      [project_id, adjAmount, adjustment_type, reason, managerId]
    );

    let newRemaining = parseFloat(project.remaining_amount);
    let newVerified = parseFloat(project.verified_paid_amount);

    if (adjustment_type === 'Waiver' || adjustment_type === 'Discount') {
      newRemaining = Math.max(0, newRemaining - adjAmount);
    } else if (adjustment_type === 'Penalty') {
      newRemaining = newRemaining + adjAmount;
    } else if (adjustment_type === 'Refund') {
      newVerified = Math.max(0, newVerified - adjAmount);
      newRemaining = Math.max(0, parseFloat(project.total_fees) - newVerified);
    }

    let newPaymentStatus = project.payment_status;
    if (newRemaining <= 0 && parseFloat(project.total_fees) > 0) {
      newPaymentStatus = 'Fully Paid';
    } else if (newVerified > 0) {
      newPaymentStatus = 'Partially Paid';
    }

    await connection.query(
      `UPDATE projects SET 
        remaining_amount = ?, 
        verified_paid_amount = ?,
        payment_status = ? 
       WHERE id = ?`,
      [newRemaining, newVerified, newPaymentStatus, project_id]
    );

    // Audit log
    await connection.query(
      `INSERT INTO activity_logs (actor_id, actor_role, project_id, action, new_value, description)
       VALUES (?, 'manager', ?, 'PAYMENT_ADJUSTMENT', ?, ?)`,
      [
        managerId,
        project_id,
        `${adjustment_type}: ₹${adjAmount}`,
        `Manager recorded ${adjustment_type} of ₹${adjAmount.toLocaleString()} for project ${project.project_code}. Reason: ${reason}. Updated remaining balance: ₹${newRemaining.toLocaleString()}.`
      ]
    );

    // Notify student
    await connection.query(
      `INSERT INTO notifications (recipient_role, recipient_id, project_id, title, message, type)
       VALUES ('student', ?, ?, 'Payment Adjustment Recorded', ?, 'payment')`,
      [
        project.student_id,
        project_id,
        `An authorized payment adjustment (${adjustment_type} of ₹${adjAmount.toLocaleString()}) was applied to your project. New outstanding balance: ₹${newRemaining.toLocaleString()}. Note: ${reason}`
      ]
    );

    await connection.commit();
    return res.status(201).json({
      success: true,
      message: `Authorized ${adjustment_type} recorded successfully.`,
      adjustment_id: result.insertId,
      remaining_amount: newRemaining,
      verified_paid_amount: newVerified,
      payment_status: newPaymentStatus
    });
  } catch (error) {
    await connection.rollback();
    console.error('Record Adjustment Error:', error);
    return res.status(500).json({ success: false, message: 'Server error recording payment adjustment.' });
  } finally {
    connection.release();
  }
};

// Manager: Get All Payment Records (With filters)
const getAllPayments = async (req, res) => {
  try {
    const { status, search } = req.query;
    let query = `
      SELECT p.*, pr.project_code, pr.project_name, pr.college, s.full_name as student_name, s.email as student_email
      FROM payments p
      JOIN projects pr ON p.project_id = pr.id
      JOIN students s ON p.student_id = s.id
      WHERE 1=1
    `;
    const params = [];

    if (status && status !== 'all') {
      query += ' AND p.payment_status = ?';
      params.push(status);
    }

    if (search) {
      query += ' AND (pr.project_code LIKE ? OR pr.project_name LIKE ? OR p.upi_transaction_id LIKE ? OR s.full_name LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY p.id DESC';

    const [payments] = await pool.query(query, params);
    return res.json({ success: true, count: payments.length, payments });
  } catch (error) {
    console.error('Get All Payments Error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching payments list.' });
  }
};

module.exports = {
  getUpiSettings,
  updateUpiSettings,
  getPaymentInfoForProject,
  submitPayment,
  verifyPayment,
  getPendingPayments,
  recordAdjustment,
  getAllPayments
};
