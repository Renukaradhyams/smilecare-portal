const { pool } = require('../config/db');
const { HttpError, handle, clean } = require('../utils/http');
const { today, isDate } = require('../utils/clinicTime');

const listClosures = handle(async (_req, res) => {
  const [rows] = await pool.query(
    `SELECT c.id, c.doctorId, c.fromDate, c.toDate, c.reason, d.name AS doctorName FROM closures c LEFT JOIN doctors d ON d.id = c.doctorId
     WHERE c.toDate >= ? ORDER BY c.fromDate`, [today()]
  );
  res.json({ success: true, data: rows });
});

const addClosure = handle(async (req, res) => {
  const b = req.body || {};
  const doctorId = clean(b.doctorId, 50);
  const { fromDate } = b;
  const toDate = b.toDate || fromDate;
  if (!isDate(fromDate) || !isDate(toDate)) throw new HttpError(400, 'Choose the dates');
  if (toDate < fromDate) throw new HttpError(400, 'The last day must be after the first day');
  if (toDate < today()) throw new HttpError(400, 'Those days have already passed');
  if (doctorId) {
    const [rows] = await pool.query('SELECT 1 FROM doctors WHERE id = ?', [doctorId]);
    if (!rows.length) throw new HttpError(400, 'Choose a doctor');
  }
  await pool.query('INSERT INTO closures (doctorId, fromDate, toDate, reason) VALUES (?, ?, ?, ?)', [doctorId, fromDate, toDate, clean(b.reason, 120)]);
  // Visits already booked on those days stay; the desk has to move them.
  const [affected] = await pool.query(
    `SELECT id, patientName, patientPhone, doctorName, date, timeSlot FROM appointments
     WHERE date >= ? AND date <= ? AND status IN ('Scheduled', 'Waiting') ${doctorId ? 'AND doctorId = ?' : ''} ORDER BY date`,
    [fromDate, toDate, ...(doctorId ? [doctorId] : [])]
  );
  res.status(201).json({ success: true, message: 'Saved', affected });
});

const removeClosure = handle(async (req, res) => {
  await pool.query('DELETE FROM closures WHERE id = ?', [req.params.id]);
  res.json({ success: true, message: 'Removed' });
});

module.exports = { listClosures, addClosure, removeClosure };
