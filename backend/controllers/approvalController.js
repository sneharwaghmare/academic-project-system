const pool = require('../config/db');

// Manager Project Approval / Review Actions (SRS 3.3)
const reviewProject = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id: projectId } = req.params;
    const managerId = req.user.id;
    const { action, remarks, rejection_reason, modification_notes, total_fees, advance_required } = req.body;

    const [projects] = await connection.query('SELECT * FROM projects WHERE id = ?', [projectId]);
    if (projects.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const project = projects[0];
    let newStatus = project.approval_status;
    let desc = '';

    if (action === 'approve') {
      newStatus = 'Approved';
      desc = `Project ${project.project_code} approved by manager.`;
      
      // Update fees if specified at approval
      const fees = total_fees !== undefined ? parseFloat(total_fees) : project.total_fees;
      const advance = advance_required !== undefined ? parseFloat(advance_required) : project.advance_required;
      const remaining = fees - project.verified_paid_amount;

      await connection.query(
        `UPDATE projects SET
          approval_status = 'Approved',
          approved_at = CURRENT_TIMESTAMP,
          manager_remarks = COALESCE(?, manager_remarks),
          total_fees = ?,
          advance_required = ?,
          remaining_amount = ?,
          current_stage = 'Project Approval'
         WHERE id = ?`,
        [remarks || 'Approved by Project Manager', fees, advance, remaining, projectId]
      );

      // Advance Milestone 2 (Project Approval) to Completed
      await connection.query(
        `UPDATE milestones SET status = 'Completed', updated_by = ?, manager_remarks = 'Milestone marked completed upon project approval.'
         WHERE project_id = ? AND stage_number = 2`,
        [managerId, projectId]
      );

      // Recalculate progress: Sum(completed weights) / Sum(all weights) * 100
      const [weights] = await connection.query(
        `SELECT 
          COALESCE(SUM(CASE WHEN status = 'Completed' THEN weight ELSE 0 END), 0) as completed_weight,
          COALESCE(SUM(weight), 100) as total_weight
         FROM milestones WHERE project_id = ?`,
        [projectId]
      );

      const progress = weights[0].total_weight > 0 
        ? Math.round((weights[0].completed_weight / weights[0].total_weight) * 100)
        : 20;

      await connection.query('UPDATE projects SET progress_percentage = ? WHERE id = ?', [progress, projectId]);

      // In-app Notification to student
      await connection.query(
        `INSERT INTO notifications (recipient_role, recipient_id, project_id, title, message, type)
         VALUES ('student', ?, ?, 'Project Approved! 🎉', ?, 'project')`,
        [project.student_id, projectId, `Congratulations! Your project "${project.project_name}" (${project.project_code}) has been formally approved.`]
      );

    } else if (action === 'reject') {
      const reason = rejection_reason || remarks;
      if (!reason) {
        await connection.rollback();
        return res.status(400).json({ success: false, message: 'A rejection reason is mandatory when declining a project.' });
      }

      newStatus = 'Rejected';
      desc = `Project ${project.project_code} rejected. Reason: ${reason}`;

      await connection.query(
        `UPDATE projects SET
          approval_status = 'Rejected',
          manager_remarks = ?
         WHERE id = ?`,
        [reason, projectId]
      );

      await connection.query(
        `INSERT INTO notifications (recipient_role, recipient_id, project_id, title, message, type)
         VALUES ('student', ?, ?, 'Project Submission Declined', ?, 'project')`,
        [project.student_id, projectId, `Your project submission "${project.project_name}" was rejected. Reason: ${reason}`]
      );

    } else if (action === 'request_changes') {
      const notes = modification_notes || remarks;
      if (!notes) {
        await connection.rollback();
        return res.status(400).json({ success: false, message: 'Please provide detailed modification instructions for the student.' });
      }

      newStatus = 'Changes Requested';
      desc = `Modifications requested for project ${project.project_code}: ${notes}`;

      await connection.query(
        `UPDATE projects SET
          approval_status = 'Changes Requested',
          manager_remarks = ?
         WHERE id = ?`,
        [notes, projectId]
      );

      await connection.query(
        `INSERT INTO notifications (recipient_role, recipient_id, project_id, title, message, type)
         VALUES ('student', ?, ?, 'Modifications Requested', ?, 'project')`,
        [project.student_id, projectId, `Manager requested modifications for project "${project.project_name}": ${notes}`]
      );

    } else if (action === 'under_review') {
      newStatus = 'Under Review';
      desc = `Project ${project.project_code} status set to Under Review.`;

      await connection.query(
        `UPDATE projects SET approval_status = 'Under Review', manager_remarks = COALESCE(?, manager_remarks) WHERE id = ?`,
        [remarks, projectId]
      );

    } else if (action === 'in_progress') {
      newStatus = 'In Progress';
      desc = `Project ${project.project_code} advanced to In Progress.`;

      await connection.query(
        `UPDATE projects SET approval_status = 'In Progress', current_stage = 'Development', manager_remarks = COALESCE(?, manager_remarks) WHERE id = ?`,
        [remarks, projectId]
      );

    } else if (action === 'completed') {
      newStatus = 'Completed';
      desc = `Project ${project.project_code} marked as successfully Completed.`;

      await connection.query(
        `UPDATE projects SET approval_status = 'Completed', current_stage = 'Project Completion', progress_percentage = 100.00, manager_remarks = COALESCE(?, manager_remarks) WHERE id = ?`,
        [remarks, projectId]
      );

      // Mark all milestones completed
      await connection.query(
        `UPDATE milestones SET status = 'Completed', updated_by = ? WHERE project_id = ?`,
        [managerId, projectId]
      );

      await connection.query(
        `INSERT INTO notifications (recipient_role, recipient_id, project_id, title, message, type)
         VALUES ('student', ?, ?, 'Project Completed! 🏆', ?, 'project')`,
        [project.student_id, projectId, `Your project "${project.project_name}" (${project.project_code}) has been marked as fully completed.`]
      );

    } else {
      await connection.rollback();
      return res.status(400).json({ success: false, message: `Invalid action '${action}'. Allowed: approve, reject, request_changes, under_review, in_progress, completed.` });
    }

    // Record decision in Table 15: project_status_history
    await connection.query(
      `INSERT INTO project_status_history (project_id, previous_status, new_status, remarks, changed_by)
       VALUES (?, ?, ?, ?, ?)`,
      [projectId, project.approval_status, newStatus, remarks || rejection_reason || modification_notes || desc, managerId]
    );

    // Log Activity in Table 11: activity_logs
    await connection.query(
      `INSERT INTO activity_logs (actor_id, actor_role, project_id, action, previous_value, new_value, description)
       VALUES (?, 'manager', ?, 'STATUS_CHANGE', ?, ?, ?)`,
      [managerId, projectId, project.approval_status, newStatus, desc]
    );

    await connection.commit();
    return res.json({ success: true, message: `Project status successfully updated to ${newStatus}.`, newStatus });
  } catch (error) {
    await connection.rollback();
    console.error('Review Project Error:', error);
    return res.status(500).json({ success: false, message: 'Server error updating project review.' });
  } finally {
    connection.release();
  }
};

// Manager Set Project Fees & Advance (SRS 3.5)
const setProjectFees = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id: projectId } = req.params;
    const managerId = req.user.id;
    const { total_fees, advance_required, remarks } = req.body;

    if (total_fees === undefined || advance_required === undefined) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Total fees and required advance amount must be specified.' });
    }

    const [projects] = await connection.query('SELECT * FROM projects WHERE id = ?', [projectId]);
    if (projects.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const project = projects[0];
    const totalFeesNum = parseFloat(total_fees);
    const advanceNum = parseFloat(advance_required);
    const remaining = totalFeesNum - project.verified_paid_amount;

    await connection.query(
      `UPDATE projects SET
        total_fees = ?,
        advance_required = ?,
        remaining_amount = ?,
        manager_remarks = COALESCE(?, manager_remarks)
       WHERE id = ?`,
      [totalFeesNum, advanceNum, remaining, remarks, projectId]
    );

    // Audit log
    await connection.query(
      `INSERT INTO activity_logs (actor_id, actor_role, project_id, action, previous_value, new_value, description)
       VALUES (?, 'manager', ?, 'FEES_UPDATED', ?, ?, ?)`,
      [
        managerId,
        projectId,
        `Total: ₹${project.total_fees}, Advance: ₹${project.advance_required}`,
        `Total: ₹${totalFeesNum}, Advance: ₹${advanceNum}`,
        `Project fees updated for ${project.project_code}. Remaining balance: ₹${remaining}.`
      ]
    );

    // Notification to student
    await connection.query(
      `INSERT INTO notifications (recipient_role, recipient_id, project_id, title, message, type)
       VALUES ('student', ?, ?, 'Project Fees Configured', ?, 'payment')`,
      [
        project.student_id,
        projectId,
        `Project fee configured: Total ₹${totalFeesNum.toLocaleString()}, Advance Required ₹${advanceNum.toLocaleString()}. You can make UPI payments from your dashboard.`
      ]
    );

    await connection.commit();
    return res.json({
      success: true,
      message: 'Project fee settings saved successfully.',
      total_fees: totalFeesNum,
      advance_required: advanceNum,
      remaining_amount: remaining
    });
  } catch (error) {
    await connection.rollback();
    console.error('Set Fees Error:', error);
    return res.status(500).json({ success: false, message: 'Server error configuring project fees.' });
  } finally {
    connection.release();
  }
};

// Aliases for REST conventions:
const approveProject = (req, res) => {
  req.body.action = 'approve';
  return reviewProject(req, res);
};

const rejectProject = (req, res) => {
  req.body.action = 'reject';
  return reviewProject(req, res);
};

const requestChanges = (req, res) => {
  req.body.action = 'request_changes';
  return reviewProject(req, res);
};

module.exports = {
  reviewProject,
  setProjectFees,
  approveProject,
  rejectProject,
  requestChanges
};
