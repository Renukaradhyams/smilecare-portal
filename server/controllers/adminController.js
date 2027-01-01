const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const { HttpError, handle, clean } = require('../utils/http');
const { today, addDays } = require('../utils/clinicTime');
const { getSettings, getPublicSettings, saveSettings } = require('../services/settingsService');
const notificationService = require('../services/notificationService');
const { sendContactEmail } = require('../mailer');
const { checkPassword } = require('./authController');
const { deskStats } = require('./appointmentsController');

const getDashboardStats = handle(async (_req, res) => {
  const [[counts]] = await pool.query(
    `SELECT (SELECT COUNT(*) FROM appointments) AS totalAppointments, (SELECT COUNT(*) FROM patients) AS totalPatients,
       (SELECT COUNT(*) FROM appointments WHERE status = 'Cancelled') AS cancelledAppointments`
  );
  const [recentPatients] = await pool.query(
    'SELECT p.*, d.name AS doctorName FROM patients p LEFT JOIN doctors d ON d.id = p.assignedDoctor ORDER BY p.createdAt DESC LIMIT 5'
  );
  const desk = await deskStats();
  res.json({ success: true, ...counts, recentPatients, todayAppointments: desk.todayAppointments, upcomingAppointments: desk.upcomingAppointments });
});

const getAppointmentTrends = handle(async (_req, res) => {
  const from = addDays(today(), -6);
  const [rows] = await pool.query(
    "SELECT date AS day, COUNT(*) AS count FROM appointments WHERE date >= ? AND date <= ? AND status <> 'Cancelled' GROUP BY date", [from, today()]
  );
  const found = new Map(rows.map((r) => [r.day, r.count]));
  res.json({ success: true, data: Array.from({ length: 7 }, (_, i) => addDays(from, i)).map((day) => ({ day, count: found.get(day) || 0 })) });
});

const getLowStockMedicines = handle(async (_req, res) => {
  const [rows] = await pool.query('SELECT * FROM medicines WHERE stock < 20 ORDER BY stock');
  res.json({ success: true, count: rows.length, data: rows });
});

const getReports = handle(async (_req, res) => {
  const months = [];
  let [y, m] = today().split('-').map(Number);
  for (let i = 0; i < 6; i += 1) { months.unshift(`${y}-${String(m).padStart(2, '0')}`); m -= 1; if (!m) { m = 12; y -= 1; } }
  const from = `${months[0]}-01`;
  const by = async (sql) => new Map((await pool.query(sql, [from]))[0].map((r) => [r.month, Number(r.n)]));
  const patients = await by("SELECT LEFT(CAST(COALESCE(registeredDate, DATE(createdAt)) AS CHAR), 7) AS month, COUNT(*) AS n FROM patients WHERE COALESCE(registeredDate, DATE(createdAt)) >= ? GROUP BY month");
  const appointments = await by("SELECT LEFT(date, 7) AS month, COUNT(*) AS n FROM appointments WHERE date >= ? AND status <> 'Cancelled' GROUP BY month");
  const revenue = await by("SELECT LEFT(CAST(date AS CHAR), 7) AS month, SUM(amount) AS n FROM invoices WHERE date >= ? AND status = 'Paid' GROUP BY month");
  const [treatments] = await pool.query("SELECT treatmentType AS name, COUNT(*) AS value FROM appointments WHERE status <> 'Cancelled' GROUP BY treatmentType ORDER BY value DESC LIMIT 8");
  const [[billing]] = await pool.query(
    "SELECT COALESCE(SUM(IF(status = 'Paid', amount, 0)), 0) AS paid, COALESCE(SUM(IF(status = 'Pending', amount, 0)), 0) AS pending FROM invoices"
  );
  res.json({
    success: true,
    monthly: months.map((month) => ({ month, patients: patients.get(month) || 0, appointments: appointments.get(month) || 0, revenue: revenue.get(month) || 0 })),
    treatments,
    billing: { paid: Number(billing.paid), pending: Number(billing.pending) },
  });
});

const getAllReceptionists = handle(async (_req, res) => {
  const [rows] = await pool.query('SELECT id, name, email, phone, avatar, role FROM receptionists ORDER BY name');
  res.json({ success: true, count: rows.length, data: rows });
});

// Logins. Passwords are stored hashed and never sent back.
const STAFF_ROLES = { admin: 'admins', doctor: 'doctors', staff: 'receptionists', pharmacist: 'pharmacists' };

const getAllCredentials = handle(async (_req, res) => {
  const [rows] = await pool.query("SELECT id, userId, username, role, isDemo, createdAt FROM user_credentials WHERE role <> 'patient' ORDER BY role, username");
  res.json({ success: true, count: rows.length, data: rows });
});

const getUsersForCredentials = handle(async (_req, res) => {
  const data = [];
  for (const [role, table] of Object.entries(STAFF_ROLES)) {
    const [rows] = await pool.query(`SELECT id, name FROM ${table} ORDER BY name`);
    rows.forEach((r) => data.push({ id: String(r.id), name: r.name, role }));
  }
  res.json({ success: true, data });
});

const upsertCredentials = handle(async (req, res) => {
  const b = req.body || {};
  const role = String(b.role || '');
  const table = STAFF_ROLES[role];
  const username = clean(b.username);
  if (!table) throw new HttpError(400, 'Choose a role');
  if (!username) throw new HttpError(400, 'Enter an email for the login');
  checkPassword(b.password);

  let userId = clean(b.userId, 50);
  const newName = clean(b.newName, 120);
  const [taken] = await pool.query('SELECT userId, role FROM user_credentials WHERE username = ?', [username]);
  if (taken.length && (taken[0].role !== role || taken[0].userId !== userId)) throw new HttpError(409, 'That email is already used for another login');
  if (!userId && newName) {
    if (role === 'doctor') throw new HttpError(400, 'Add the doctor on the Doctors page first');
    if (role === 'admin') {
      const [r] = await pool.query('INSERT INTO admins (name, email) VALUES (?, ?)', [newName, username]);
      userId = String(r.insertId);
    } else {
      userId = `${role === 'staff' ? 's' : 'ph'}${Date.now()}`;
      await pool.query(`INSERT INTO ${table} (id, name) VALUES (?, ?)`, [userId, newName]);
    }
  }
  const [person] = await pool.query(`SELECT id FROM ${table} WHERE id = ?`, [userId]);
  if (!person.length) throw new HttpError(400, 'Choose who this login is for');
  await pool.query(
    `INSERT INTO user_credentials (userId, username, password, role) VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE username = VALUES(username), password = VALUES(password), isDemo = 0, tokenVersion = tokenVersion + 1`,
    [userId, username, await bcrypt.hash(b.password, 10), role]
  );
  res.json({ success: true, message: 'Login saved' });
});

const deleteCredentials = handle(async (req, res) => {
  const [rows] = await pool.query('SELECT id, role FROM user_credentials WHERE id = ?', [req.params.id]);
  if (!rows.length) throw new HttpError(404, 'Login not found');
  if (rows[0].id === req.user.credentialId) throw new HttpError(400, 'You cannot delete the login you are using');
  await pool.query('DELETE FROM user_credentials WHERE id = ?', [rows[0].id]);
  res.json({ success: true, message: 'Login deleted' });
});

// Settings and the contact form
const readSettings = handle(async (_req, res) => res.json({ success: true, data: await getSettings() }));
const readPublicSettings = handle(async (_req, res) => res.json({ success: true, data: await getPublicSettings() }));
const writeSettings = handle(async (req, res) => {
  const b = req.body || {};
  if ('clinicName' in b && !clean(b.clinicName)) throw new HttpError(400, 'Clinic name is required');
  if (b.openTime && b.closeTime && b.openTime >= b.closeTime) throw new HttpError(400, 'Closing time must be after opening time');
  res.json({ success: true, message: 'Settings saved', data: await saveSettings(b) });
});

const submitContact = handle(async (req, res) => {
  const b = req.body || {};
  const entry = { name: clean(b.name, 120), email: clean(b.email), phone: clean(b.phone, 30), subject: clean(b.subject), message: clean(b.message, 4000) };
  if (!entry.name || !entry.message) throw new HttpError(400, 'Enter your name and message');
  if (!entry.email && !entry.phone) throw new HttpError(400, 'Enter an email or phone number so we can reply');
  await pool.query('INSERT INTO contact_messages SET ?', [entry]);
  for (const targetRole of ['admin', 'staff']) {
    await notificationService.create({ title: 'Website message', message: `${entry.name}: ${entry.message.slice(0, 200)}`, fromUser: 'Website', targetRole });
  }
  sendContactEmail(entry).catch((e) => console.error('mail.warn:', e.message));
  res.status(201).json({ success: true, message: 'Message sent' });
});
const listMessages = handle(async (_req, res) => {
  const [rows] = await pool.query('SELECT * FROM contact_messages ORDER BY isHandled, createdAt DESC LIMIT 500');
  res.json({ success: true, data: rows });
});
const handleMessage = handle(async (req, res) => {
  await pool.query('UPDATE contact_messages SET isHandled = ? WHERE id = ?', [req.body?.isHandled ? 1 : 0, req.params.id]);
  res.json({ success: true, message: 'Updated' });
});

module.exports = {
  getDashboardStats, getAppointmentTrends, getLowStockMedicines, getReports, getAllReceptionists, getAllCredentials, getUsersForCredentials,
  upsertCredentials, deleteCredentials, readSettings, readPublicSettings, writeSettings, submitContact, listMessages, handleMessage,
};
