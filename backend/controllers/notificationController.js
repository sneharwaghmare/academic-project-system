const pool = require('../config/db');

// Get Notifications for Current User
const getNotifications = async (req, res) => {
  try {
    const { role, id: userId } = req.user;

    let query = '';
    let params = [];

    if (role === 'manager') {
      query = `SELECT * FROM notifications 
               WHERE recipient_role = 'manager' 
               ORDER BY is_read ASC, id DESC 
               LIMIT 50`;
    } else {
      query = `SELECT * FROM notifications 
               WHERE recipient_role = 'student' AND (recipient_id = ? OR recipient_id IS NULL)
               ORDER BY is_read ASC, id DESC 
               LIMIT 50`;
      params.push(userId);
    }

    const [notifications] = await pool.query(query, params);

    // Unread count
    let unreadCountQuery = '';
    let unreadParams = [];
    if (role === 'manager') {
      unreadCountQuery = `SELECT COUNT(*) as unread FROM notifications WHERE recipient_role = 'manager' AND is_read = 0`;
    } else {
      unreadCountQuery = `SELECT COUNT(*) as unread FROM notifications WHERE recipient_role = 'student' AND (recipient_id = ? OR recipient_id IS NULL) AND is_read = 0`;
      unreadParams.push(userId);
    }

    const [countRows] = await pool.query(unreadCountQuery, unreadParams);

    return res.json({
      success: true,
      notifications,
      unreadCount: countRows[0]?.unread || 0
    });
  } catch (error) {
    console.error('Get Notifications Error:', error);
    return res.status(500).json({ success: false, message: 'Server error retrieving notifications.' });
  }
};

// Mark Single Notification as Read
const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('UPDATE notifications SET is_read = 1 WHERE id = ?', [id]);
    return res.json({ success: true, message: 'Notification marked as read.' });
  } catch (error) {
    console.error('Mark Read Error:', error);
    return res.status(500).json({ success: false, message: 'Server error updating notification.' });
  }
};

// Mark All Notifications as Read
const markAllAsRead = async (req, res) => {
  try {
    const { role, id: userId } = req.user;

    if (role === 'manager') {
      await pool.query("UPDATE notifications SET is_read = 1 WHERE recipient_role = 'manager'");
    } else {
      await pool.query("UPDATE notifications SET is_read = 1 WHERE recipient_role = 'student' AND (recipient_id = ? OR recipient_id IS NULL)", [userId]);
    }

    return res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (error) {
    console.error('Mark All Read Error:', error);
    return res.status(500).json({ success: false, message: 'Server error clearing notifications.' });
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead
};
