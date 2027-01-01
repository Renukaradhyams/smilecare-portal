const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

const PLACEHOLDER = /^(secret|replace|your_|changeme|smilecare-default)/i;
const configured = process.env.JWT_SECRET || '';
const usable = configured.length >= 16 && !PLACEHOLDER.test(configured);
if (!usable) {
  console.warn('auth.warn: JWT_SECRET is missing or a placeholder. Using a random one: everyone is logged out at each restart.');
}
const JWT_SECRET = usable ? configured : crypto.randomBytes(48).toString('hex');

const sign = (payload, expiresIn) => jwt.sign(payload, JWT_SECRET, { expiresIn, algorithm: 'HS256' });

const authenticate = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ success: false, message: 'Please log in' });
  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({ success: false, message: 'Your session has expired. Please log in again.' });
  }
  try {
    // A deleted login or a changed password ends its sessions at once.
    const [rows] = await pool.query('SELECT userId, role, tokenVersion FROM user_credentials WHERE id = ?', [payload.cid]);
    if (!rows.length || rows[0].tokenVersion !== payload.v) {
      return res.status(401).json({ success: false, message: 'Your session has ended. Please log in again.' });
    }
    req.user = { credentialId: payload.cid, id: rows[0].userId, role: payload.display ? 'display' : rows[0].role, name: payload.name };
    return next();
  } catch (error) {
    console.error('auth.error:', error.message);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
};

const allow = (...roles) => (req, res, next) => (roles.includes(req.user?.role)
  ? next()
  : res.status(403).json({ success: false, message: 'You do not have permission to do this' }));

module.exports = { sign, authenticate, allow };
