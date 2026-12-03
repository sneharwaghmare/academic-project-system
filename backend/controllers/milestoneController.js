const pool = require('../config/db');

const getWeightedMilestoneStatuses = (milestones, progressPercentage) => {
  const weights = milestones.map((milestone) => Math.max(0, Number(milestone.weight) || 0));
  const totalWeight = weights.reduce((total, weight) => total + weight, 0);
  let remainingWeight = totalWeight * progressPercentage / 100;
  let targetReached = progressPercentage === 0 || totalWeight === 0;

  return milestones.map((milestone, index) => {
    const weight = weights[index];
    let status = 'Pending';

    if (progressPercentage === 100) {
      status = 'Completed';
    } else if (!targetReached) {
      if (weight === 0 || remainingWeight + 1e-9 >= weight) {
        status = 'Completed';
        remainingWeight = Math.max(0, remainingWeight - weight);
      } else if (remainingWeight > 1e-9) {
        status = 'In Progress';
        remainingWeight = 0;
        targetReached = true;
      } else {
        targetReached = true;
      }
    }

    return { ...milestone, status };
  });
};

// Get Milestones for a Project
const getMilestones = async (req, res) => {
  try {
    const { projectId } = req.params;
    const [milestones] = await pool.query(
      'SELECT * FROM milestones WHERE project_id = ? ORDER BY stage_number ASC',
      [projectId]
    );
    return res.json({ success: true, milestones });
  } catch (error) {
    console.error('Get Milestones Error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching milestones.' });
  }
};

// Update Milestone (Manager Only) - Recalculates Progress Percentage
const updateMilestone = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id: milestoneId } = req.params;
    const managerId = req.user.id;
    const { status, weight, start_date, due_date, manager_remarks, title, description } = req.body;

    const [milestones] = await connection.query('SELECT * FROM milestones WHERE id = ?', [milestoneId]);
    if (milestones.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Milestone not found.' });
    }

    const milestone = milestones[0];
    const projectId = milestone.project_id;

    await connection.query(
      `UPDATE milestones SET
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        status = COALESCE(?, status),
        weight = COALESCE(?, weight),
        start_date = COALESCE(?, start_date),
        due_date = COALESCE(?, due_date),
        manager_remarks = COALESCE(?, manager_remarks),
        updated_by = ?
       WHERE id = ?`,
      [title, description, status, weight, start_date, due_date, manager_remarks, managerId, milestoneId]
    );

    // Calculate official progress using weight formula:
    // Progress (%) = (Sum of Completed Milestone Weights / Sum of All Milestone Weights) * 100
    const [weights] = await connection.query(
      `SELECT 
        COALESCE(SUM(CASE WHEN status = 'Completed' THEN weight ELSE 0 END), 0) as completed_weight,
        COALESCE(SUM(weight), 100) as total_weight
       FROM milestones WHERE project_id = ?`,
      [projectId]
    );

    const completedWeight = parseFloat(weights[0].completed_weight);
    const totalWeight = parseFloat(weights[0].total_weight);
    const calculatedProgress = totalWeight > 0 ? Math.round((completedWeight / totalWeight) * 100 * 100) / 100 : 0;

    // Check current active stage
    const [activeStage] = await connection.query(
      `SELECT title FROM milestones WHERE project_id = ? AND status IN ('In Progress', 'Pending') ORDER BY stage_number ASC LIMIT 1`,
      [projectId]
    );
    const currentStage = activeStage.length > 0 ? activeStage[0].title : 'Project Completion';

    await connection.query(
      `UPDATE projects SET 
        progress_percentage = ?,
        current_stage = ?,
        manual_progress_override = 0
       WHERE id = ?`,
      [calculatedProgress, currentStage, projectId]
    );

    // Log Activity
    await connection.query(
      `INSERT INTO activity_logs (actor_id, actor_role, project_id, action, previous_value, new_value, description)
       VALUES (?, 'manager', ?, 'MILESTONE_UPDATED', ?, ?, ?)`,
      [
        managerId,
        projectId,
        `${milestone.title}: ${milestone.status}`,
        `${title || milestone.title}: ${status || milestone.status}`,
        `Milestone "${milestone.title}" updated to ${status || milestone.status}. Project progress recalculated to ${calculatedProgress}%.`
      ]
    );

    // Notify Project Student
    const [projects] = await connection.query('SELECT student_id, project_name, project_code FROM projects WHERE id = ?', [projectId]);
    if (projects.length > 0) {
      await connection.query(
        `INSERT INTO notifications (recipient_role, recipient_id, project_id, title, message, type)
         VALUES ('student', ?, ?, 'Project Progress Updated', ?, 'progress')`,
        [
          projects[0].student_id,
          projectId,
          `Milestone "${milestone.title}" updated. Current project progress is now ${calculatedProgress}%. Current stage: ${currentStage}.`
        ]
      );
    }

    await connection.commit();
    return res.json({
      success: true,
      message: 'Milestone updated and progress recalculated successfully.',
      calculatedProgress,
      currentStage
    });
  } catch (error) {
    await connection.rollback();
    console.error('Update Milestone Error:', error);
    return res.status(500).json({ success: false, message: 'Server error updating milestone.' });
  } finally {
    connection.release();
  }
};

// Manual Progress Percentage Override (SRS 3.4)
const overrideProgress = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { projectId } = req.params;
    const managerId = req.user.id;
    const { progress_percentage, reason, current_stage } = req.body;

    if (progress_percentage === undefined || !reason) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Both progress percentage (0-100) and justification reason are required for manual override.' });
    }

    const progressNum = Math.min(100, Math.max(0, parseFloat(progress_percentage)));
    const shouldMarkCompleted = progressNum === 100;

    const [projects] = await connection.query('SELECT * FROM projects WHERE id = ?', [projectId]);
    if (projects.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const project = projects[0];
    const [milestones] = await connection.query(
      'SELECT id, stage_number, title, weight FROM milestones WHERE project_id = ? ORDER BY stage_number ASC, id ASC',
      [projectId]
    );
    const milestoneStatuses = getWeightedMilestoneStatuses(milestones, progressNum);
    const completedMilestoneCount = milestoneStatuses.filter((milestone) => milestone.status === 'Completed').length;
    const currentStage = shouldMarkCompleted
      ? 'Project Completion'
      : milestoneStatuses.find((milestone) => milestone.status !== 'Completed')?.title || current_stage || project.current_stage;
    const projectStatus = shouldMarkCompleted
      ? 'Completed'
      : project.approval_status === 'Completed'
        ? 'In Progress'
        : project.approval_status;

    await connection.query(
      `UPDATE projects SET
        progress_percentage = ?,
        manual_progress_override = 1,
        approval_status = ?,
        current_stage = ?,
        manager_remarks = CONCAT(COALESCE(manager_remarks, ''), '\n[Manual Progress Override]: ', ?)
       WHERE id = ?`,
      [progressNum, projectStatus, currentStage, reason, projectId]
    );

    for (const milestone of milestoneStatuses) {
      await connection.query(
        'UPDATE milestones SET status = ?, updated_by = ? WHERE id = ?',
        [milestone.status, managerId, milestone.id]
      );
    }

    if (projectStatus !== project.approval_status) {
      await connection.query(
        `INSERT INTO project_status_history (project_id, previous_status, new_status, remarks, changed_by)
         VALUES (?, ?, ?, ?, ?)`,
        [
          projectId,
          project.approval_status,
          projectStatus,
          `Manual progress override to ${progressNum}%: ${reason}`,
          managerId
        ]
      );
    }

    // Audit log (MANDATORY per SRS 3.4)
    await connection.query(
      `INSERT INTO activity_logs (actor_id, actor_role, project_id, action, previous_value, new_value, description)
       VALUES (?, 'manager', ?, 'MANUAL_PROGRESS_OVERRIDE', ?, ?, ?)`,
      [
        managerId,
        projectId,
        `${project.progress_percentage}%`,
        `${progressNum}% (${projectStatus})`,
        `Manager manual progress override to ${progressNum}%. ${completedMilestoneCount} of ${milestoneStatuses.length} milestones marked Completed; current stage: ${currentStage}. Reason: ${reason}`
      ]
    );

    // Notification to student
    await connection.query(
      `INSERT INTO notifications (recipient_role, recipient_id, project_id, title, message, type)
       VALUES ('student', ?, ?, ?, ?, ?)`,
      [
        project.student_id,
        projectId,
        shouldMarkCompleted ? 'Project Completed' : 'Project Progress Adjustment',
        shouldMarkCompleted
          ? `Your project "${project.project_name}" (${project.project_code}) was marked completed with all milestones completed. Reason: ${reason}`
          : `Project progress has been manually updated to ${progressNum}% by your manager. Milestone statuses now follow weighted stage progress; current stage: ${currentStage}. Note: ${reason}`,
        shouldMarkCompleted ? 'project' : 'progress'
      ]
    );

    await connection.commit();
    return res.json({
      success: true,
      message: shouldMarkCompleted
        ? 'Progress set to 100%. All milestones and project status were marked Completed.'
        : 'Manual progress override recorded. Milestone statuses were updated by weighted progress.',
      progress_percentage: progressNum,
      project_status: projectStatus,
      current_stage: currentStage,
      milestones_completed: completedMilestoneCount,
      milestone_count: milestoneStatuses.length
    });
  } catch (error) {
    await connection.rollback();
    console.error('Override Progress Error:', error);
    return res.status(500).json({ success: false, message: 'Server error updating manual progress.' });
  } finally {
    connection.release();
  }
};

module.exports = {
  getMilestones,
  updateMilestone,
  overrideProgress
};
