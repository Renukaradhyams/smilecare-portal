const { pool } = require('../config/db');
const { clean, phoneKey } = require('../utils/http');
const { today } = require('../utils/clinicTime');

// Two people registering at once must not get the same ID, so the number is taken under a lock.
const createPatient = async (data, db = null) => {
  const connection = db || await pool.getConnection();
  try {
    await connection.query("SELECT GET_LOCK('aradhya_patient_id', 10)");
    const [[{ maxId }]] = await connection.query(
      "SELECT MAX(CAST(SUBSTRING(id, 3) AS UNSIGNED)) AS maxId FROM patients WHERE id REGEXP '^(GC|AP)[0-9]+$'"
    );
    const id = `AP${String(Number(maxId || 0) + 1).padStart(2, '0')}`;
    await connection.query(
      `INSERT INTO patients (id, name, email, phone, emergencyContact, age, gender, address, bloodGroup, status, registeredDate, assignedDoctor, isSentinel)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active', ?, ?, ?)`,
      [id, clean(data.name, 120), clean(data.email), clean(data.phone, 30), clean(data.emergencyContact, 30),
        Number(data.age) > 0 && Number(data.age) < 130 ? Number(data.age) : null, clean(data.gender, 20), clean(data.address, 1000),
        clean(data.bloodGroup, 10), today(), clean(data.assignedDoctor, 50), data.isSentinel ? 1 : 0]
    );
    return id;
  } finally {
    await connection.query("SELECT RELEASE_LOCK('aradhya_patient_id')").catch(() => {});
    if (!db) connection.release();
  }
};

const findByContact = async (phone, email) => {
  const key = phoneKey(phone);
  if (key.length === 10) {
    const [rows] = await pool.query(
      "SELECT * FROM patients WHERE RIGHT(REPLACE(REPLACE(REPLACE(phone, ' ', ''), '-', ''), '+', ''), 10) = ? ORDER BY createdAt LIMIT 1", [key]
    );
    if (rows.length) return rows[0];
  }
  if (clean(email)) {
    const [rows] = await pool.query('SELECT * FROM patients WHERE email = ? ORDER BY createdAt LIMIT 1', [clean(email)]);
    if (rows.length) return rows[0];
  }
  return null;
};

module.exports = { createPatient, findByContact };
