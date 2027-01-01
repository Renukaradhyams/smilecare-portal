const { pool } = require('../config/db');
const notificationService = require('../services/notificationService');
const { HttpError, handle, clean } = require('../utils/http');

const userKey = (user) => `${user.role}:${user.id}`;
const VISIBLE = "(n.toUser = ? OR n.toUser = 'all') AND (n.targetRole = ? OR n.targetRole = 'all')";

// Read and cleared marks are per person, so one admin reading a notice does not hide it from the others.
const getNotifications = handle(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT n.id, n.type, n.title, n.message, n.fromUser, n.toUser, n.targetRole, n.priority, n.createdAt, (r.notificationId IS NOT NULL) AS isRead
     FROM notifications n LEFT JOIN notification_reads r ON r.notificationId = n.id AND r.userKey = ?
     WHERE ${VISIBLE} AND COALESCE(r.cleared, 0) = 0 ORDER BY n.createdAt DESC, n.id DESC LIMIT 50`,
    [userKey(req.user), req.user.id, req.user.role]
  );
  res.json({ success: true, data: rows.map((n) => ({ ...n, isRead: !!n.isRead })) });
});

const markAsRead = handle(async (req, res) => {
  await pool.query(`INSERT IGNORE INTO notification_reads (notificationId, userKey) SELECT n.id, ? FROM notifications n WHERE n.id = ? AND ${VISIBLE}`,
    [userKey(req.user), req.params.id, req.user.id, req.user.role]);
  res.json({ success: true });
});
const markAll = (cleared) => handle(async (req, res) => {
  await pool.query(
    `INSERT INTO notification_reads (notificationId, userKey, cleared) SELECT n.id, ?, ? FROM notifications n WHERE ${VISIBLE}
     ON DUPLICATE KEY UPDATE cleared = GREATEST(cleared, VALUES(cleared))`,
    [userKey(req.user), cleared, req.user.id, req.user.role]
  );
  res.json({ success: true });
});

const sendMessage = handle(async (req, res) => {
  const b = req.body || {};
  const message = clean(b.message, 1000);
  if (!message) throw new HttpError(400, 'Type a message');
  if (!['doctor', 'admin', 'staff', 'pharmacist'].includes(b.targetRole)) throw new HttpError(400, 'Choose who to send it to');
  const priority = ['normal', 'urgent', 'emergency'].includes(b.priority) ? b.priority : 'normal';
  const result = await notificationService.create({
    type: { normal: 'info', urgent: 'warning', emergency: 'error' }[priority], priority, message, targetRole: b.targetRole,
    title: `Message from ${req.user.name}`, toUser: clean(b.toUser, 50) || 'all', fromUser: req.user.name,
  });
  if (!result.success) throw new Error(result.error);
  res.status(201).json({ success: true, message: 'Sent' });
});

module.exports = { getNotifications, markAsRead, markAllRead: markAll(0), clearAll: markAll(1), sendMessage };
