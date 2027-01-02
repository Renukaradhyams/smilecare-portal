// Vitals, uploaded reports and follow-up visits
const { pool } = require('../config/db');
const { HttpError, handle, clean } = require('../utils/http');
const { today, addDays, isDate } = require('../utils/clinicTime');
const { loadOwned } = require('./appointmentsController');

// ---------- Vitals: one set for each visit ----------
const RANGES = {
  systolic: [50, 260, 'upper blood pressure'], diastolic: [30, 160, 'lower blood pressure'], pulse: [25, 250, 'pulse'],
  temperature: [85, 112, 'temperature (°F)'], spo2: [50, 100, 'oxygen level'], sugar: [20, 900, 'blood sugar'],
  weight: [0.5, 400, 'weight'], height: [20, 250, 'height'],
};

const saveVitals = handle(async (req, res) => {
  const appt = await loadOwned(req);
  if (!appt.patientId) throw new HttpError(400, 'This visit has no patient record');
  if (appt.date !== today() || ['Cancelled', 'No Show'].includes(appt.status)) throw new HttpError(400, 'Vitals can be entered only for today\'s visits');
  const values = {};
  for (const [key, [min, max, label]] of Object.entries(RANGES)) {
    const raw = req.body?.[key];
    if (raw === undefined || raw === null || raw === '') { values[key] = null; continue; }
    const n = Number(raw);
    if (!(n >= min && n <= max)) throw new HttpError(400, `Check the ${label}: it should be between ${min} and ${max}`);
    values[key] = n;
  }
  if (!Object.values(values).some((v) => v !== null)) throw new HttpError(400, 'Enter at least one value');
  if ((values.systolic === null) !== (values.diastolic === null)) throw new HttpError(400, 'Enter both blood pressure numbers');
  if (values.systolic !== null && values.systolic <= values.diastolic) throw new HttpError(400, 'The upper blood pressure must be higher than the lower one');
  const row = { ...values, patientId: appt.patientId, recordedBy: req.user.name, date: appt.date };
  await pool.query('INSERT INTO vitals SET ?, appointmentId = ? ON DUPLICATE KEY UPDATE ?', [row, appt.id, row]);
  res.json({ success: true, message: 'Vitals saved' });
});

// ---------- Reports, X-rays and other files ----------
const MAX_FILE = 5 * 1024 * 1024;
const CATEGORIES = ['Lab report', 'X-ray', 'Scan', 'Consent form', 'Other'];

// The type comes from the file's own first bytes, never from its name.
const typeOf = (b) => {
  if (b.subarray(0, 5).toString('latin1') === '%PDF-') return 'application/pdf';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP') return 'image/webp';
  return null;
};
const header = (req, name) => { try { return clean(decodeURIComponent(req.get(name) || ''), 120); } catch { return null; } };

const uploadFile = handle(async (req, res) => {
  const [patients] = await pool.query('SELECT id FROM patients WHERE id = ?', [clean(req.params.id, 50)]);
  if (!patients.length) throw new HttpError(404, 'Patient not found');
  const data = req.body;
  if (!Buffer.isBuffer(data) || !data.length) throw new HttpError(400, 'Choose a file');
  const mime = typeOf(data);
  if (!mime) throw new HttpError(400, 'Only PDF, JPG, PNG and WEBP files can be added');
  const title = header(req, 'x-file-title');
  const category = header(req, 'x-file-category');
  if (!title) throw new HttpError(400, 'Enter a name for the file');
  if (!CATEGORIES.includes(category)) throw new HttpError(400, 'Choose the kind of file');
  const [r] = await pool.query(
    'INSERT INTO patient_files (patientId, title, category, mime, size, data, uploadedBy, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [patients[0].id, title, category, mime, data.length, data, req.user.name, today()]
  );
  res.status(201).json({ success: true, message: 'File added', id: r.insertId });
});

const openFile = handle(async (req, res) => {
  const [rows] = await pool.query('SELECT patientId, mime, data FROM patient_files WHERE id = ?', [req.params.id]);
  if (!rows.length || (req.user.role === 'patient' && rows[0].patientId !== req.user.id)) throw new HttpError(404, 'File not found');
  res.set({ 'Content-Type': rows[0].mime, 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': 'attachment' });
  res.send(rows[0].data);
});

const deleteFile = handle(async (req, res) => {
  const [r] = await pool.query('DELETE FROM patient_files WHERE id = ?', [req.params.id]);
  if (!r.affectedRows) throw new HttpError(404, 'File not found');
  res.json({ success: true, message: 'File deleted' });
});

// ---------- Follow-ups: due this week or overdue, and not booked yet ----------
const listFollowUps = handle(async (_req, res) => {
  const [rows] = await pool.query(
    `SELECT rx.id, rx.patientId, rx.followUpDate, rx.date AS visitDate, rx.doctorId, COALESCE(d.name, rx.doctorName) AS doctorName,
       p.name AS patientName, p.phone AS patientPhone
     FROM prescriptions rx JOIN patients p ON p.id = rx.patientId LEFT JOIN doctors d ON d.id = rx.doctorId
     WHERE rx.followUpDate IS NOT NULL AND rx.followUpDone = 0 AND rx.followUpDate <= ?
       AND NOT EXISTS (SELECT 1 FROM appointments a WHERE a.patientId = rx.patientId AND a.doctorId = rx.doctorId
         AND a.date > rx.date AND a.status NOT IN ('Cancelled', 'No Show'))
       AND NOT EXISTS (SELECT 1 FROM prescriptions newer WHERE newer.patientId = rx.patientId AND newer.doctorId = rx.doctorId
         AND newer.followUpDate IS NOT NULL AND newer.createdAt > rx.createdAt)
     ORDER BY rx.followUpDate`, [addDays(today(), 7)]
  );
  res.json({ success: true, count: rows.length, data: rows });
});

const closeFollowUp = handle(async (req, res) => {
  const [r] = await pool.query('UPDATE prescriptions SET followUpDone = 1 WHERE id = ? AND followUpDate IS NOT NULL', [clean(req.params.id, 50)]);
  if (!r.affectedRows) throw new HttpError(404, 'Follow-up not found');
  res.json({ success: true, message: 'Removed from the list' });
});

const checkFollowUp = (value) => {
  if (!value) return null;
  if (!isDate(value) || value <= today() || value > addDays(today(), 730)) throw new HttpError(400, 'Choose a follow-up date after today');
  return value;
};

module.exports = { MAX_FILE, saveVitals, uploadFile, openFile, deleteFile, listFollowUps, closeFollowUp, checkFollowUp };
