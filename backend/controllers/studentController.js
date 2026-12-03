const pool = require('../config/db');

// Manager: Get all registered students with project statistics (SRS Section 2.1 & 3.1)
const getAllStudents = async (req, res) => {
  try {
    const { college, search } = req.query;

    let query = `
      SELECT 
        s.id, 
        s.full_name, 
        s.email, 
        s.phone, 
        s.college, 
        s.department, 
        s.academic_year, 
        s.created_at,
        COUNT(p.id) as project_count
      FROM students s
      LEFT JOIN projects p ON s.id = p.student_id
      WHERE 1=1
    `;
    const params = [];

    if (college) {
      query += ` AND s.college = ?`;
      params.push(college);
    }

    if (search) {
      query += ` AND (s.full_name LIKE ? OR s.email LIKE ? OR s.department LIKE ?)`;
      const searchParam = `%${search}%`;
      params.push(searchParam, searchParam, searchParam);
    }

    query += ` GROUP BY s.id ORDER BY s.id DESC`;

    const [students] = await pool.query(query, params);

    return res.json({
      success: true,
      count: students.length,
      students
    });
  } catch (error) {
    console.error('Get All Students Error:', error);
    return res.status(500).json({ success: false, message: 'Server error retrieving student directory.' });
  }
};

// Manager: Get single student by ID
const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;

    const [students] = await pool.query(
      `SELECT id, full_name, email, phone, college, department, academic_year, created_at 
       FROM students WHERE id = ?`,
      [id]
    );

    if (students.length === 0) {
      return res.status(404).json({ success: false, message: 'Student record not found.' });
    }

    const student = students[0];

    // Fetch projects registered by this student
    const [projects] = await pool.query(
      `SELECT id, project_code, project_name, category, approval_status, progress_percentage, total_fees, verified_paid_amount, remaining_amount, created_at 
       FROM projects WHERE student_id = ? ORDER BY id DESC`,
      [id]
    );

    return res.json({
      success: true,
      student,
      projects
    });
  } catch (error) {
    console.error('Get Student Detail Error:', error);
    return res.status(500).json({ success: false, message: 'Server error retrieving student details.' });
  }
};

// Student: Update own profile
const updateStudentProfile = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { full_name, phone, college, department, academic_year } = req.body;

    await pool.query(
      `UPDATE students 
       SET full_name = COALESCE(?, full_name), 
           phone = COALESCE(?, phone), 
           college = COALESCE(?, college), 
           department = COALESCE(?, department), 
           academic_year = COALESCE(?, academic_year) 
       WHERE id = ?`,
      [full_name, phone, college, department, academic_year, studentId]
    );

    return res.json({ success: true, message: 'Student profile updated successfully.' });
  } catch (error) {
    console.error('Update Student Profile Error:', error);
    return res.status(500).json({ success: false, message: 'Server error updating student profile.' });
  }
};

module.exports = {
  getAllStudents,
  getStudentById,
  updateStudentProfile
};
