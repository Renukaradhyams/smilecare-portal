const { pool } = require('../config/db');

const notificationService = {
  async create({ type, title, message, fromUser, toUser = 'all', targetRole = 'all', priority = 'normal' }) {
    try {
      await pool.query(
        `INSERT INTO notifications (type, title, message, fromUser, toUser, targetRole, priority)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [type || 'info', title, message, fromUser || 'System', toUser, targetRole, priority]
      );
      return { success: true };
    } catch (error) {
      console.error('notificationService.error:', error.message);
      return { success: false, error: error.message };
    }
  },
};

module.exports = notificationService;
