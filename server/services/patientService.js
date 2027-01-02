const { pool } = require('../config/db');
const { clean, phoneKey } = require('../utils/http');
const { today } = require('../utils/clinicTime');

const nameKey = (name) => String(name || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

// Families share a phone or an email, so a contact alone never identifies a person.
// It is the same patient only when the name matches too.
const findSamePerson = async (name, phone, email, db = pool) => {
  const phoneDigits = phoneKey(phone);
  const mail = clean(email);
  const [rows] = await db.query(
    `SELECT * FROM patients
     WHERE (? <> '' AND RIGHT(REPLACE(REPLACE(REPLACE(phone, ' ', ''), '-', ''), '+', ''), 10) = ?) OR (? <> '' AND email = ?)
     ORDER BY createdAt, id`,
    [phoneDigits.length === 10 ? phoneDigits : '', phoneDigits, mail || '', mail || '']
  );
  return rows.find((r) => nameKey(r.name) === nameKey(name)) || null;
};

// Finds the person or adds them. Done under one lock, so two requests at once never add them twice.
const findOrCreatePatient = async (data, db = null) => {
  const connection = db || await pool.getConnection();
  try {
    await connection.query("SELECT GET_LOCK('aradhya_patient_id', 10)");
    const same = await findSamePerson(data.name, data.phone, data.email, connection);
    if (same) return { id: same.id, created: false };
    const [[{ maxId }]] = await connection.query(
      "SELECT MAX(CAST(SUBSTRING(id, 3) AS UNSIGNED)) AS maxId FROM patients WHERE id REGEXP '^(GC|AP)[0-9]+$'"
    );
    const id = `AP${String(Number(maxId || 0) + 1).padStart(2, '0')}`;
    await connection.query(
      `INSERT INTO patients (id, name, email, phone, emergencyContact, age, gender, address, bloodGroup, status, registeredDate, assignedDoctor, isSentinel)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active', ?, ?, ?)`,
      [id, clean(data.name, 120), clean(data.email), clean(data.phone, 30), clean(data.emergencyContact, 30),
        data.age ?? null, clean(data.gender, 20), clean(data.address, 1000),
        clean(data.bloodGroup, 10), today(), clean(data.assignedDoctor, 50), data.isSentinel ? 1 : 0]
    );
    return { id, created: true };
  } finally {
    await connection.query("SELECT RELEASE_LOCK('aradhya_patient_id')").catch(() => {});
    if (!db) connection.release();
  }
};

module.exports = { findSamePerson, findOrCreatePatient };
