const pool = require('../config/db');

// Helper to generate next unique project code: PRJ-1001, PRJ-1002...
const generateProjectCode = async () => {
  const [rows] = await pool.query('SELECT project_code FROM projects ORDER BY id DESC LIMIT 1');
  if (rows.length === 0) {
    return 'PRJ-1001';
  }
  const lastCode = rows[0].project_code; // e.g. PRJ-1005
  const numPart = parseInt(lastCode.replace('PRJ-', ''), 10);
  const nextNum = isNaN(numPart) ? 1001 : numPart + 1;
  return `PRJ-${nextNum}`;
};

// Standard 9 Milestones from SRS Section 3.4
const standardMilestones = [
  { stage: 1, title: 'Project Registration', description: 'Submission of project proposal and team composition', weight: 10.00 },
  { stage: 2, title: 'Project Approval', description: 'Evaluation and formal approval by Project Manager', weight: 10.00 },
  { stage: 3, title: 'Requirement Analysis', description: 'SRS document finalization and scope sign-off', weight: 10.00 },
  { stage: 4, title: 'Design and Planning', description: 'System architecture, UI wireframes, and database design', weight: 10.00 },
  { stage: 5, title: 'Development', description: 'Core functional modules coding and integration', weight: 25.00 },
  { stage: 6, title: 'Testing and Validation', description: 'Unit testing, user acceptance testing and defect fixing', weight: 15.00 },
  { stage: 7, title: 'Documentation', description: 'Project report, user manual, and thesis drafting', weight: 10.00 },
  { stage: 8, title: 'Final Submission', description: 'Final report, code repository, and presentation review', weight: 5.00 },
  { stage: 9, title: 'Project Completion', description: 'Final viva defense, certificate issuance, and project sign-off', weight: 5.00 }
];

// SRS-008: Register a New Project
const registerProject = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const studentId = req.user.id;
    const {
      project_name,
      description,
      category,
      technology,
      college,
      department,
      academic_year,
      member_count,
      team_leader_name,
      start_date,
      expected_completion_date,
      additional_remarks,
      team_members // array of { full_name, email, phone, college, department, is_team_leader }
    } = req.body;

    // Validation
    if (!project_name || !description || !category || !technology || !college || !department || !academic_year || !start_date || !expected_completion_date) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Please fill in all mandatory project fields.' });
    }

    if (new Date(start_date) > new Date(expected_completion_date)) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Project start date cannot be after the expected completion date.' });
    }

    if (!Array.isArray(team_members) || team_members.length === 0) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'A project must have at least one team member.' });
    }

    if (team_members.length !== parseInt(member_count, 10)) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: `The team member count (${member_count}) must match the number of entered members (${team_members.length}).` });
    }

    const hasLeader = team_members.some(m => m.is_team_leader);
    if (!hasLeader) {
      team_members[0].is_team_leader = true;
    }

    const projectCode = await generateProjectCode();

    const [projectResult] = await connection.query(
      `INSERT INTO projects (
        project_code, project_name, description, category, technology,
        college, department, academic_year, student_id, team_leader_name,
        member_count, start_date, expected_completion_date, additional_remarks,
        approval_status, progress_percentage, current_stage, total_fees, advance_required,
        verified_paid_amount, remaining_amount, payment_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', 10.00, 'Project Registration', 0.00, 0.00, 0.00, 0.00, 'Not Paid')`,
      [
        projectCode, project_name, description, category, technology,
        college, department, academic_year, studentId, team_leader_name || team_members[0].full_name,
        member_count, start_date, expected_completion_date, additional_remarks || null
      ]
    );

    const projectId = projectResult.insertId;

    // Insert Team Members
    for (const member of team_members) {
      await connection.query(
        `INSERT INTO project_members (project_id, full_name, email, phone, college, department, is_team_leader)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [projectId, member.full_name, member.email, member.phone, member.college || college, member.department || department, member.is_team_leader ? 1 : 0]
      );
    }

    // Insert Standard 9 Milestones
    for (const ms of standardMilestones) {
      const isFirst = ms.stage === 1;
      await connection.query(
        `INSERT INTO milestones (project_id, stage_number, title, description, weight, status)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [projectId, ms.stage, ms.title, ms.description, ms.weight, isFirst ? 'Completed' : 'Pending']
      );
    }

    // Log activity
    await connection.query(
      `INSERT INTO activity_logs (actor_id, actor_role, project_id, action, new_value, description)
       VALUES (?, 'student', ?, 'PROJECT_SUBMITTED', 'Pending', ?)`,
      [studentId, projectId, `Project ${projectCode} (${project_name}) submitted for manager approval.`]
    );

    // Notify Project Manager
    await connection.query(
      `INSERT INTO notifications (recipient_role, project_id, title, message, type)
       VALUES ('manager', ?, 'New Project Submission', ?, 'project')`,
      [projectId, `A new project "${project_name}" (${projectCode}) has been submitted by ${team_leader_name || team_members[0].full_name} for approval.`]
    );

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: `Project registered successfully with ID ${projectCode}. It is currently waiting for manager review.`,
      project_id: projectId,
      project_code: projectCode
    });
  } catch (error) {
    await connection.rollback();
    console.error('Project Registration Error:', error);
    return res.status(500).json({ success: false, message: 'Server error while registering project.' });
  } finally {
    connection.release();
  }
};

// Get All Projects (Filtered by Role: Managers see all; Students see their own)
const getProjects = async (req, res) => {
  try {
    const { role, id } = req.user;
    const { status, category, college, search, page = 1, limit = 20 } = req.query;

    let baseQuery = `
      SELECT p.*, s.full_name as submitter_name, s.email as submitter_email
      FROM projects p
      LEFT JOIN students s ON p.student_id = s.id
      WHERE 1=1
    `;
    const params = [];

    if (role === 'student') {
      baseQuery += ' AND p.student_id = ?';
      params.push(id);
    }

    if (status && status !== 'all') {
      baseQuery += ' AND p.approval_status = ?';
      params.push(status);
    }

    if (category && category !== 'all') {
      baseQuery += ' AND p.category = ?';
      params.push(category);
    }

    if (college && college !== 'all') {
      baseQuery += ' AND p.college LIKE ?';
      params.push(`%${college}%`);
    }

    if (search) {
      baseQuery += ' AND (p.project_name LIKE ? OR p.project_code LIKE ? OR p.technology LIKE ? OR p.college LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    baseQuery += ' ORDER BY p.id DESC';

    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const paginatedQuery = `${baseQuery} LIMIT ? OFFSET ?`;
    const paginatedParams = [...params, parseInt(limit, 10), offset];

    const [projects] = await pool.query(paginatedQuery, paginatedParams);
    const [countResult] = await pool.query(
      `SELECT COUNT(*) as total FROM (${baseQuery}) as filtered`,
      params
    );

    return res.json({
      success: true,
      projects,
      total: countResult[0]?.total || 0,
      page: parseInt(page, 10),
      totalPages: Math.ceil((countResult[0]?.total || 0) / parseInt(limit, 10))
    });
  } catch (error) {
    console.error('Get Projects Error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching projects.' });
  }
};

// Get Detailed Project View by ID
const getProjectById = async (req, res) => {
  try {
    const { id: projectId } = req.params;
    const { role, id: userId } = req.user;

    const [projects] = await pool.query(
      `SELECT p.*, s.full_name as submitter_name, s.email as submitter_email, s.phone as submitter_phone
       FROM projects p
       LEFT JOIN students s ON p.student_id = s.id
       WHERE p.id = ?`,
      [projectId]
    );

    if (projects.length === 0) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const project = projects[0];

    // Student permission check: can only view their own project
    if (role === 'student' && project.student_id !== userId) {
      return res.status(403).json({ success: false, message: 'Access denied. You can only view your own registered projects.' });
    }

    // Fetch Team Members
    const [members] = await pool.query('SELECT * FROM project_members WHERE project_id = ? ORDER BY is_team_leader DESC, id ASC', [projectId]);

    // Fetch Milestones
    const [milestones] = await pool.query('SELECT * FROM milestones WHERE project_id = ? ORDER BY stage_number ASC', [projectId]);

    // Fetch Payments
    const [payments] = await pool.query('SELECT * FROM payments WHERE project_id = ? ORDER BY id DESC', [projectId]);

    // Fetch Documents
    const [documents] = await pool.query('SELECT * FROM documents WHERE project_id = ? ORDER BY id DESC', [projectId]);

    // Fetch Activity Logs
    const [activityLogs] = await pool.query('SELECT * FROM activity_logs WHERE project_id = ? ORDER BY id DESC LIMIT 50', [projectId]);

    return res.json({
      success: true,
      project: {
        ...project,
        members,
        milestones,
        payments,
        documents,
        activityLogs
      }
    });
  } catch (error) {
    console.error('Get Project Detail Error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching project details.' });
  }
};

// Update Project (Allowed only if status is Draft or Changes Requested)
const updateProject = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id: projectId } = req.params;
    const studentId = req.user.id;
    const {
      project_name,
      description,
      category,
      technology,
      start_date,
      expected_completion_date,
      additional_remarks,
      team_members
    } = req.body;

    const [projects] = await connection.query('SELECT * FROM projects WHERE id = ?', [projectId]);
    if (projects.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const project = projects[0];
    if (project.student_id !== studentId) {
      await connection.rollback();
      return res.status(403).json({ success: false, message: 'You can only update your own project.' });
    }

    if (!['Draft', 'Changes Requested'].includes(project.approval_status)) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: `Project cannot be modified while in status '${project.approval_status}'. Changes are only allowed when modifications are requested by the manager.`
      });
    }

    await connection.query(
      `UPDATE projects SET
        project_name = COALESCE(?, project_name),
        description = COALESCE(?, description),
        category = COALESCE(?, category),
        technology = COALESCE(?, technology),
        start_date = COALESCE(?, start_date),
        expected_completion_date = COALESCE(?, expected_completion_date),
        additional_remarks = COALESCE(?, additional_remarks),
        approval_status = 'Pending'
       WHERE id = ?`,
      [project_name, description, category, technology, start_date, expected_completion_date, additional_remarks, projectId]
    );

    if (Array.isArray(team_members) && team_members.length > 0) {
      await connection.query('DELETE FROM project_members WHERE project_id = ?', [projectId]);
      for (const m of team_members) {
        await connection.query(
          `INSERT INTO project_members (project_id, full_name, email, phone, college, department, is_team_leader)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [projectId, m.full_name, m.email, m.phone, m.college || project.college, m.department || project.department, m.is_team_leader ? 1 : 0]
        );
      }
      await connection.query('UPDATE projects SET member_count = ? WHERE id = ?', [team_members.length, projectId]);
    }

    await connection.query(
      `INSERT INTO activity_logs (actor_id, actor_role, project_id, action, previous_value, new_value, description)
       VALUES (?, 'student', ?, 'MODIFICATIONS_RESUBMITTED', 'Changes Requested', 'Pending', ?)`,
      [studentId, projectId, `Student resubmitted modifications for project ${project.project_code}. Status changed to Pending.`]
    );

    await connection.query(
      `INSERT INTO notifications (recipient_role, project_id, title, message, type)
       VALUES ('manager', ?, 'Modifications Resubmitted', ?, 'project')`,
      [projectId, `Student has updated and resubmitted the project "${project.project_name}" (${project.project_code}) for your review.`]
    );

    await connection.commit();
    return res.json({ success: true, message: 'Project modifications saved and resubmitted for manager review.' });
  } catch (error) {
    await connection.rollback();
    console.error('Update Project Error:', error);
    return res.status(500).json({ success: false, message: 'Server error updating project.' });
  } finally {
    connection.release();
  }
};

module.exports = {
  registerProject,
  getProjects,
  getProjectById,
  updateProject,
  standardMilestones
};
