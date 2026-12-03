const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const getRegistrationCodeStatus = async (req, res) => {
  try {
    const [settings] = await pool.query(
      'SELECT id FROM manager_registration_settings WHERE id = 1'
    );
    return res.json({ success: true, configured: settings.length > 0 });
  } catch (error) {
    console.error('Manager Registration Code Status Error:', error);
    return res.status(500).json({ success: false, message: 'Server error retrieving manager registration code status.' });
  }
};

const setRegistrationCode = async (req, res) => {
  const registrationCode = req.body && req.body.registration_code;
  if (typeof registrationCode !== 'string' || registrationCode.trim().length < 12) {
    return res.status(400).json({
      success: false,
      message: 'The manager registration code must be at least 12 characters long.'
    });
  }

  let connection;
  let transactionStarted = false;
  try {
    const codeHash = await bcrypt.hash(registrationCode.trim(), 10);
    connection = await pool.getConnection();
    await connection.beginTransaction();
    transactionStarted = true;

    await connection.query(
      `INSERT INTO manager_registration_settings (id, code_hash, updated_by)
       VALUES (1, ?, ?)
       ON DUPLICATE KEY UPDATE
         code_hash = VALUES(code_hash),
         updated_by = VALUES(updated_by),
         updated_at = CURRENT_TIMESTAMP`,
      [codeHash, req.user.id]
    );
    await connection.query(
      `INSERT INTO activity_logs (actor_role, actor_id, action, description)
       VALUES ('manager', ?, 'MANAGER_REGISTRATION_CODE_UPDATED', 'Manager registration code was created or rotated.')`,
      [req.user.id]
    );

    await connection.commit();
    transactionStarted = false;
    return res.json({ success: true, message: 'Manager registration code saved.' });
  } catch (error) {
    if (connection && transactionStarted) {
      await connection.rollback();
    }
    console.error('Set Manager Registration Code Error:', error);
    return res.status(500).json({ success: false, message: 'Server error saving manager registration code.' });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

const getPendingRegistrations = async (req, res) => {
  try {
    const [registrations] = await pool.query(
      `SELECT id, full_name, email, phone, designation, created_at
       FROM manager_registration_requests
       WHERE status = 'Pending' AND invitation_verified = 1
       ORDER BY created_at ASC`
    );
    return res.json({ success: true, registrations });
  } catch (error) {
    console.error('Pending Manager Registrations Error:', error);
    return res.status(500).json({ success: false, message: 'Server error retrieving manager registration requests.' });
  }
};

const approveRegistration = async (req, res) => {
  const requestId = Number(req.params.id);
  if (!Number.isSafeInteger(requestId) || requestId < 1) {
    return res.status(400).json({ success: false, message: 'A valid registration request ID is required.' });
  }

  let connection;
  let transactionStarted = false;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    transactionStarted = true;

    const [requests] = await connection.query(
      `SELECT id, full_name, email, password_hash, phone, designation
       FROM manager_registration_requests
       WHERE id = ? AND status = 'Pending' AND invitation_verified = 1
       FOR UPDATE`,
      [requestId]
    );
    if (requests.length === 0) {
      await connection.rollback();
      transactionStarted = false;
      return res.status(404).json({ success: false, message: 'Pending manager registration request not found.' });
    }

    const request = requests[0];
    const [students] = await connection.query('SELECT id FROM students WHERE email = ? LIMIT 1', [request.email]);
    const [managers] = await connection.query('SELECT id FROM managers WHERE email = ? LIMIT 1', [request.email]);
    if (students.length > 0 || managers.length > 0) {
      await connection.rollback();
      transactionStarted = false;
      return res.status(409).json({
        success: false,
        message: 'This email is already associated with an account and cannot be approved as a manager.'
      });
    }

    if (!request.password_hash) {
      throw new Error('Pending manager registration is missing its password hash.');
    }

    const [result] = await connection.query(
      `INSERT INTO managers (full_name, email, password_hash, phone, designation, role)
       VALUES (?, ?, ?, ?, ?, 'manager')`,
      [request.full_name, request.email, request.password_hash, request.phone, request.designation]
    );
    await connection.query(
      `UPDATE manager_registration_requests
       SET status = 'Approved', password_hash = NULL, reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [req.user.id, requestId]
    );
    await connection.query(
      `INSERT INTO activity_logs (actor_role, actor_id, action, new_value, description)
       VALUES ('manager', ?, 'MANAGER_REGISTRATION_APPROVED', ?, ?)`,
      [req.user.id, request.email, `Manager registration approved for ${request.full_name} (${request.email}).`]
    );

    await connection.commit();
    transactionStarted = false;
    return res.json({
      success: true,
      message: 'Manager registration approved.',
      manager_id: result.insertId
    });
  } catch (error) {
    if (connection && transactionStarted) {
      await connection.rollback();
    }
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }
    console.error('Approve Manager Registration Error:', error);
    return res.status(500).json({ success: false, message: 'Server error approving manager registration.' });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

const rejectRegistration = async (req, res) => {
  const requestId = Number(req.params.id);
  if (!Number.isSafeInteger(requestId) || requestId < 1) {
    return res.status(400).json({ success: false, message: 'A valid registration request ID is required.' });
  }

  let connection;
  let transactionStarted = false;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    transactionStarted = true;

    const [requests] = await connection.query(
      `SELECT full_name, email
       FROM manager_registration_requests
       WHERE id = ? AND status = 'Pending' AND invitation_verified = 1
       FOR UPDATE`,
      [requestId]
    );
    if (requests.length === 0) {
      await connection.rollback();
      transactionStarted = false;
      return res.status(404).json({ success: false, message: 'Pending manager registration request not found.' });
    }

    const request = requests[0];
    await connection.query(
      `UPDATE manager_registration_requests
       SET status = 'Rejected', password_hash = NULL, reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [req.user.id, requestId]
    );
    await connection.query(
      `INSERT INTO activity_logs (actor_role, actor_id, action, new_value, description)
       VALUES ('manager', ?, 'MANAGER_REGISTRATION_REJECTED', ?, ?)`,
      [req.user.id, request.email, `Manager registration rejected for ${request.full_name} (${request.email}).`]
    );

    await connection.commit();
    transactionStarted = false;
    return res.json({ success: true, message: 'Manager registration rejected.' });
  } catch (error) {
    if (connection && transactionStarted) {
      await connection.rollback();
    }
    console.error('Reject Manager Registration Error:', error);
    return res.status(500).json({ success: false, message: 'Server error rejecting manager registration.' });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

module.exports = {
  getRegistrationCodeStatus,
  setRegistrationCode,
  getPendingRegistrations,
  approveRegistration,
  rejectRegistration
};
