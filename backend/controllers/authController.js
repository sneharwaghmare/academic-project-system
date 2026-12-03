const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const pool = require('../config/db');
const { JWT_SECRET } = require('../middleware/auth');

// SRS-002: Student Registration
const studentRegister = async (req, res) => {
  try {
    const { full_name, email, password, phone, college, department, academic_year } = req.body;

    if (!full_name || !email || !password || !phone || !college || !department || !academic_year) {
      return res.status(400).json({ success: false, message: 'All registration fields are required.' });
    }

    // Check if email is already registered in either students or managers
    const [existingStudent] = await pool.query('SELECT id FROM students WHERE email = ?', [email.trim().toLowerCase()]);
    if (existingStudent.length > 0) {
      return res.status(400).json({ success: false, message: 'A student account with this email already exists.' });
    }

    const [existingManager] = await pool.query('SELECT id FROM managers WHERE email = ?', [email.trim().toLowerCase()]);
    if (existingManager.length > 0) {
      return res.status(400).json({ success: false, message: 'This email is reserved for system administration.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      `INSERT INTO students (full_name, email, password_hash, phone, college, department, academic_year, role)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'student')`,
      [full_name.trim(), email.trim().toLowerCase(), passwordHash, phone.trim(), college.trim(), department.trim(), academic_year.trim()]
    );

    const newStudentId = result.insertId;

    // Send welcome in-app notification
    await pool.query(
      `INSERT INTO notifications (recipient_role, recipient_id, title, message, type)
       VALUES ('student', ?, 'Welcome to Academic Project Monitoring System', 'Your student account has been created successfully. You can now register and track your academic projects.', 'system')`,
      [newStudentId]
    );

    // Audit log
    await pool.query(
      `INSERT INTO activity_logs (actor_role, actor_id, action, new_value, description)
       VALUES ('student', ?, 'STUDENT_REGISTERED', ?, ?)`,
      [newStudentId, email.trim().toLowerCase(), `New student registered: ${full_name} (${email.trim().toLowerCase()}) - ${college}`]
    );

    const token = jwt.sign(
      { id: newStudentId, role: 'student', email: email.trim().toLowerCase(), name: full_name.trim() },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      success: true,
      message: 'Student account registered successfully.',
      token,
      user: {
        id: newStudentId,
        full_name: full_name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        college: college.trim(),
        department: department.trim(),
        academic_year: academic_year.trim(),
        role: 'student'
      }
    });
  } catch (error) {
    console.error('Registration Error:', error);
    return res.status(500).json({ success: false, message: 'Server error during student registration.' });
  }
};

const managerRegister = async (req, res) => {
  const { full_name, email, password, phone, designation } = req.body;
  const requiredValues = [full_name, email, password, phone, designation];
  if (requiredValues.some((value) => typeof value !== 'string' || value.trim() === '')) {
    return res.status(400).json({ success: false, message: 'All manager registration fields are required.' });
  }

  if (password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
  }

  const cleanEmail = email.trim().toLowerCase();
  let connection;
  let transactionStarted = false;
  try {
    const passwordHash = await bcrypt.hash(password, 10);
    connection = await pool.getConnection();
    await connection.beginTransaction();
    transactionStarted = true;

    const [existingStudent] = await connection.query('SELECT id FROM students WHERE email = ? FOR UPDATE', [cleanEmail]);
    const [existingManager] = await connection.query('SELECT id FROM managers WHERE email = ? FOR UPDATE', [cleanEmail]);
    if (existingStudent.length > 0 || existingManager.length > 0) {
      await connection.rollback();
      transactionStarted = false;
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const [result] = await connection.query(
      `INSERT INTO managers (full_name, email, password_hash, phone, designation, role)
       VALUES (?, ?, ?, ?, ?, 'manager')`,
      [full_name.trim(), cleanEmail, passwordHash, phone.trim(), designation.trim()]
    );
    if (!result.insertId) {
      throw new Error('Manager account was not created.');
    }

    await connection.query(
      `UPDATE manager_registration_requests
       SET status = 'Approved', password_hash = NULL, reviewed_by = NULL, reviewed_at = CURRENT_TIMESTAMP
       WHERE email = ? AND status = 'Pending'`,
      [cleanEmail]
    );
    await connection.query(
      `INSERT INTO activity_logs (actor_role, actor_id, action, new_value, description)
       VALUES ('manager', ?, 'MANAGER_REGISTERED', ?, ?)`,
      [result.insertId, cleanEmail, `New manager registered: ${full_name.trim()} (${cleanEmail}).`]
    );

    await connection.commit();
    transactionStarted = false;
    const manager = {
      id: result.insertId,
      full_name: full_name.trim(),
      email: cleanEmail,
      phone: phone.trim(),
      designation: designation.trim(),
      role: 'manager'
    };
    const token = jwt.sign(
      { id: manager.id, role: manager.role, email: manager.email, name: manager.full_name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    return res.status(201).json({
      success: true,
      message: 'Manager account created successfully.',
      token,
      user: manager
    });
  } catch (error) {
    if (connection && transactionStarted) {
      await connection.rollback();
    }
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }
    console.error('Manager Registration Error:', error);
    return res.status(500).json({ success: false, message: 'Server error during manager registration.' });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// SRS-003: Login for both Manager and Student
const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    let user = null;
    let userRole = role;

    if (userRole === 'manager') {
      const [managers] = await pool.query('SELECT * FROM managers WHERE email = ?', [cleanEmail]);
      if (managers.length > 0) {
        user = managers[0];
      }
    } else if (userRole === 'student') {
      const [students] = await pool.query('SELECT * FROM students WHERE email = ?', [cleanEmail]);
      if (students.length > 0) {
        user = students[0];
      }
    } else {
      // Auto-detect role
      const [managers] = await pool.query('SELECT * FROM managers WHERE email = ?', [cleanEmail]);
      if (managers.length > 0) {
        user = managers[0];
        userRole = 'manager';
      } else {
        const [students] = await pool.query('SELECT * FROM students WHERE email = ?', [cleanEmail]);
        if (students.length > 0) {
          user = students[0];
          userRole = 'student';
        }
      }
    }

    if (!user && userRole === 'manager') {
      let connection;
      let transactionStarted = false;
      try {
        connection = await pool.getConnection();
        await connection.beginTransaction();
        transactionStarted = true;

        const [pendingRequests] = await connection.query(
          `SELECT id, full_name, email, password_hash, phone, designation
           FROM manager_registration_requests
           WHERE email = ? AND status = 'Pending'
           FOR UPDATE`,
          [cleanEmail]
        );

        if (pendingRequests.length > 0 &&
          pendingRequests[0].password_hash &&
          await bcrypt.compare(password, pendingRequests[0].password_hash)) {
          const request = pendingRequests[0];
          const [students] = await connection.query(
            'SELECT id FROM students WHERE email = ? LIMIT 1',
            [cleanEmail]
          );
          if (students.length > 0) {
            await connection.rollback();
            transactionStarted = false;
            return res.status(401).json({ success: false, message: 'Invalid credentials or account does not exist.' });
          }

          const [managers] = await connection.query(
            'SELECT * FROM managers WHERE email = ? FOR UPDATE',
            [cleanEmail]
          );
          if (managers.length > 0) {
            user = managers[0];
          } else {
            const [result] = await connection.query(
              `INSERT INTO managers (full_name, email, password_hash, phone, designation, role)
               VALUES (?, ?, ?, ?, ?, 'manager')`,
              [request.full_name, request.email, request.password_hash, request.phone, request.designation]
            );
            user = {
              id: result.insertId,
              full_name: request.full_name,
              email: request.email,
              password_hash: request.password_hash,
              phone: request.phone,
              designation: request.designation,
              role: 'manager'
            };
            await connection.query(
              `UPDATE manager_registration_requests
               SET status = 'Approved', password_hash = NULL, reviewed_by = NULL, reviewed_at = CURRENT_TIMESTAMP
               WHERE id = ?`,
              [request.id]
            );
            await connection.query(
              `INSERT INTO activity_logs (actor_role, actor_id, action, new_value, description)
               VALUES ('manager', ?, 'MANAGER_REGISTERED', ?, ?)`,
              [result.insertId, cleanEmail, `Manager account activated at sign-in: ${request.full_name} (${cleanEmail}).`]
            );
          }
        }

        await connection.commit();
        transactionStarted = false;
      } catch (error) {
        if (connection && transactionStarted) {
          await connection.rollback();
        }
        throw error;
      } finally {
        if (connection) {
          connection.release();
        }
      }
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials or account does not exist.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials. Password is incorrect.' });
    }

    const token = jwt.sign(
      { id: user.id, role: userRole, email: user.email, name: user.full_name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const { password_hash, ...safeUser } = user;
    safeUser.role = userRole;

    return res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: safeUser
    });
  } catch (error) {
    console.error('Login Error:', error);
    return res.status(500).json({ success: false, message: 'Server error during login.' });
  }
};

// SRS-005: Get Current User Profile (GET /api/auth/profile and GET /api/auth/me)
const getProfile = async (req, res) => {
  try {
    const { id, role } = req.user;
    let query = role === 'manager' 
      ? 'SELECT id, full_name, email, phone, designation, profile_image, role, created_at FROM managers WHERE id = ?'
      : 'SELECT id, full_name, email, phone, college, department, academic_year, profile_image, role, created_at FROM students WHERE id = ?';

    const [rows] = await pool.query(query, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User profile not found.' });
    }

    return res.json({ success: true, user: rows[0] });
  } catch (error) {
    console.error('Profile Fetch Error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching profile.' });
  }
};

// SRS-005: Update Profile
const updateProfile = async (req, res) => {
  try {
    const { id, role } = req.user;
    if (role === 'manager') {
      const { full_name, phone, designation } = req.body;
      await pool.query(
        'UPDATE managers SET full_name = COALESCE(?, full_name), phone = COALESCE(?, phone), designation = COALESCE(?, designation) WHERE id = ?',
        [full_name, phone, designation, id]
      );
    } else {
      const { full_name, phone, college, department, academic_year } = req.body;
      await pool.query(
        `UPDATE students 
         SET full_name = COALESCE(?, full_name), 
             phone = COALESCE(?, phone), 
             college = COALESCE(?, college), 
             department = COALESCE(?, department), 
             academic_year = COALESCE(?, academic_year) 
         WHERE id = ?`,
        [full_name, phone, college, department, academic_year, id]
      );
    }

    return res.json({ success: true, message: 'Profile updated successfully.' });
  } catch (error) {
    console.error('Profile Update Error:', error);
    return res.status(500).json({ success: false, message: 'Server error updating profile.' });
  }
};

// SRS-004 & Table 12: Password Recovery (Generates Cryptographic Reset Token)
const forgotPassword = async (req, res) => {
  try {
    const { email, new_password } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check if user is student or manager
    let userRole = null;
    let userId = null;

    const [students] = await pool.query('SELECT id FROM students WHERE email = ?', [cleanEmail]);
    if (students.length > 0) {
      userRole = 'student';
      userId = students[0].id;
    } else {
      const [managers] = await pool.query('SELECT id FROM managers WHERE email = ?', [cleanEmail]);
      if (managers.length > 0) {
        userRole = 'manager';
        userId = managers[0].id;
      }
    }

    if (!userId) {
      return res.status(404).json({ success: false, message: 'No registered account found with that email address.' });
    }

    // Direct password reset if new_password provided (simplified developer mode)
    if (new_password) {
      if (new_password.length < 6) {
        return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
      }
      const passwordHash = await bcrypt.hash(new_password, 10);
      if (userRole === 'student') {
        await pool.query('UPDATE students SET password_hash = ? WHERE id = ?', [passwordHash, userId]);
      } else {
        await pool.query('UPDATE managers SET password_hash = ? WHERE id = ?', [passwordHash, userId]);
      }
      return res.json({ success: true, message: 'Password has been updated successfully.' });
    }

    // Standard cryptographic token generation stored in password_reset_tokens table
    const resetToken = crypto.randomBytes(24).toString('hex');

    await pool.query(
      `INSERT INTO password_reset_tokens (user_role, user_id, token_hash, expires_at)
       VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 2 HOUR))`,
      [userRole, userId, resetToken]
    );

    return res.json({
      success: true,
      message: 'Password reset token generated successfully. Use this token on the reset password screen.',
      reset_token: resetToken,
      reset_url: `/reset-password?token=${resetToken}`
    });
  } catch (error) {
    console.error('Password Reset Request Error:', error);
    return res.status(500).json({ success: false, message: 'Server error processing password recovery request.' });
  }
};

// SRS-004: Reset Password with Token
const resetPassword = async (req, res) => {
  try {
    const { token, new_password } = req.body;
    if (!token || !new_password) {
      return res.status(400).json({ success: false, message: 'Token and new password are required.' });
    }

    if (new_password.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters long.' });
    }

    const [tokens] = await pool.query(
      `SELECT * FROM password_reset_tokens 
       WHERE token_hash = ? AND used_at IS NULL AND expires_at > NOW() 
       ORDER BY id DESC LIMIT 1`,
      [token.trim()]
    );

    if (tokens.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid or expired password reset token. Please request a new token.' });
    }

    const resetRecord = tokens[0];
    const passwordHash = await bcrypt.hash(new_password, 10);

    if (resetRecord.user_role === 'student') {
      await pool.query('UPDATE students SET password_hash = ? WHERE id = ?', [passwordHash, resetRecord.user_id]);
    } else {
      await pool.query('UPDATE managers SET password_hash = ? WHERE id = ?', [passwordHash, resetRecord.user_id]);
    }

    // Mark token as used
    await pool.query('UPDATE password_reset_tokens SET used_at = CURRENT_TIMESTAMP WHERE id = ?', [resetRecord.id]);

    // Audit log
    await pool.query(
      `INSERT INTO activity_logs (actor_role, actor_id, action, description)
       VALUES (?, ?, 'PASSWORD_RESET', 'User reset account password via token verification.')`,
      [resetRecord.user_role, resetRecord.user_id]
    );

    return res.json({
      success: true,
      message: 'Password has been reset successfully. You can now log in with your new password.'
    });
  } catch (error) {
    console.error('Reset Password Error:', error);
    return res.status(500).json({ success: false, message: 'Server error resetting password.' });
  }
};

module.exports = {
  studentRegister,
  managerRegister,
  login,
  getProfile,
  updateProfile,
  forgotPassword,
  resetPassword
};
