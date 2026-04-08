const db = require('../db');

const getAllPatients = (_req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM patients ORDER BY rowid DESC').all();
    return res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    console.error('patients.error: Failed to fetch patients:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch patients' });
  }
};

module.exports = { getAllPatients };
