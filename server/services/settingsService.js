const { pool } = require('../config/db');

const DEFAULTS = {
  clinicName: 'Aradhya Hospital Management',
  phone: '+91 98765 43210',
  email: 'info@aradhyanextgenlabs.online',
  address: '2nd Main 3rd Cross Rd, MCC B Block, Kuvempu Nagar, Davanagere, Karnataka 577004',
  openTime: '09:00',
  closeTime: '20:00',
  closedDays: '0', // weekday numbers, 0 = Sunday
  upiId: '',
  emailConfirmations: '1',
  emailReminders: '1',
  emailClinicAlerts: '1',
};
const PUBLIC_KEYS = ['clinicName', 'phone', 'email', 'address', 'openTime', 'closeTime', 'closedDays', 'upiId'];

const getSettings = async () => {
  const [rows] = await pool.query('SELECT name, value FROM clinic_settings');
  const saved = Object.fromEntries(rows.filter((r) => r.name in DEFAULTS).map((r) => [r.name, r.value]));
  return { ...DEFAULTS, ...saved };
};

const getPublicSettings = async () => {
  const all = await getSettings();
  return Object.fromEntries(PUBLIC_KEYS.map((k) => [k, all[k]]));
};

const saveSettings = async (values) => {
  for (const [name, value] of Object.entries(values)) {
    if (!(name in DEFAULTS)) continue;
    await pool.query(
      'INSERT INTO clinic_settings (name, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value)',
      [name, String(value).slice(0, 500)]
    );
  }
  return getSettings();
};

module.exports = { getSettings, getPublicSettings, saveSettings };
