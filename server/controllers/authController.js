const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const { sign } = require('../middleware/auth');
const { HttpError, handle, clean } = require('../utils/http');
const validate = require('../utils/validate');
const { findOrCreatePatient } = require('../services/patientService');
const { DEMO_USERNAMES, demoPassword } = require('../config/demoAccounts');

const ROLES = ['admin', 'doctor', 'staff', 'pharmacist', 'patient'];
const PROFILE_SQL = {
  admin: 'SELECT id, name, email FROM admins WHERE id = ?',
  doctor: 'SELECT id, name, specialization, email FROM doctors WHERE id = ?',
  staff: 'SELECT id, name, role, email FROM receptionists WHERE id = ?',
  pharmacist: 'SELECT id, name, email FROM pharmacists WHERE id = ?',
  patient: 'SELECT id, name, email, phone FROM patients WHERE id = ?',
};
// Compared against when the username is unknown, so both cases take the same time.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

const checkPassword = (password) => {
  if (typeof password !== 'string' || password.length < 8) throw new HttpError(400, 'Password must be at least 8 characters');
  if (password.length > 72) throw new HttpError(400, 'Password is too long');
};

const session = (cred, profile) => ({
  success: true,
  token: sign({ cid: cred.id, v: cred.tokenVersion, name: profile.name }, '12h'),
  role: cred.role,
  [cred.role]: profile,
});

const login = handle(async (req, res) => {
  const username = clean(req.body?.email);
  const { password } = req.body || {};
  const role = String(req.body?.role || '').toLowerCase();
  if (!username || typeof password !== 'string' || !password || !ROLES.includes(role)) {
    throw new HttpError(400, 'Enter your email and password');
  }
  const [rows] = await pool.query('SELECT * FROM user_credentials WHERE username = ? AND role = ? LIMIT 1', [username, role]);
  const ok = await bcrypt.compare(password, rows[0]?.password || DUMMY_HASH);
  if (!rows.length || !ok) throw new HttpError(401, 'Wrong email or password');
  const [profiles] = await pool.query(PROFILE_SQL[role], [rows[0].userId]);
  if (!profiles.length) throw new HttpError(401, 'Wrong email or password');
  res.json(session(rows[0], profiles[0]));
});

const registerPatientAccount = handle(async (req, res) => {
  const name = clean(req.body?.name, 120);
  const email = validate.email(req.body?.email, { required: true });
  const phone = validate.phone(req.body?.phone, { required: true });
  if (!name || name.length < 2) throw new HttpError(400, 'Enter your full name');
  checkPassword(req.body?.password);
  const hash = await bcrypt.hash(req.body.password, 10);

  const connection = await pool.getConnection();
  const lock = `aradhya:reg:${email.toLowerCase()}`.slice(0, 64);
  try {
    await connection.query('SELECT GET_LOCK(?, 10)', [lock]);
    const [used] = await connection.query('SELECT 1 FROM user_credentials WHERE username = ?', [email]);
    if (used.length) throw new HttpError(409, 'This email already has an account. Log in, or ask reception to set a new password.');
    const { id, created } = await findOrCreatePatient({ name, email, phone }, connection);
    // An existing record holds medical details, so knowing its name and phone must not be enough to open it.
    if (!created) throw new HttpError(409, 'You are already in our records. Ask reception to set up your login.');
    const [result] = await connection.query(
      "INSERT INTO user_credentials (userId, username, password, role) VALUES (?, ?, ?, 'patient')", [id, email, hash]
    );
    res.status(201).json(session({ id: result.insertId, tokenVersion: 1, role: 'patient' }, { id, name, email, phone }));
  } finally {
    await connection.query('SELECT RELEASE_LOCK(?)', [lock]).catch(() => {});
    connection.release();
  }
});

const changePassword = handle(async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  checkPassword(newPassword);
  const [[cred]] = await pool.query('SELECT * FROM user_credentials WHERE id = ?', [req.user.credentialId]);
  if (cred.isDemo) throw new HttpError(400, 'The demo password is set on the server and cannot be changed here');
  if (!await bcrypt.compare(String(currentPassword || ''), cred.password)) throw new HttpError(400, 'Current password is wrong');
  await pool.query('UPDATE user_credentials SET password = ?, tokenVersion = tokenVersion + 1 WHERE id = ?',
    [await bcrypt.hash(newPassword, 10), cred.id]);
  res.json({
    success: true, message: 'Password changed',
    token: sign({ cid: cred.id, v: cred.tokenVersion + 1, name: req.user.name }, '12h'),
  });
});

// A long-lived pass for the waiting-room screen. It can only read the public queue board.
const createTvToken = handle(async (req, res) => {
  const [[cred]] = await pool.query('SELECT id, tokenVersion FROM user_credentials WHERE id = ?', [req.user.credentialId]);
  res.json({ success: true, token: sign({ cid: cred.id, v: cred.tokenVersion, name: 'TV', display: true }, '180d') });
});

const demoUsername = (req, res) => {
  const username = demoPassword() ? DEMO_USERNAMES[req.params.role] : null;
  res.json({ success: true, username: username || null });
};

module.exports = { ROLES, checkPassword, login, registerPatientAccount, changePassword, createTvToken, demoUsername };
