const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const { HttpError, handle, clean } = require('../utils/http');
const validate = require('../utils/validate');
const { today, isDate } = require('../utils/clinicTime');
const notificationService = require('../services/notificationService');
const { findOrCreatePatient, findSamePerson } = require('../services/patientService');
const { checkPassword } = require('./authController');
const { asInvoice } = require('../services/billingService');
const { asVitals } = require('./appointmentsController');
const { parseMedicines } = require('./pharmacistController');

const loadPatient = async (id) => {
  const [rows] = await pool.query(
    'SELECT p.*, d.name AS doctorName FROM patients p LEFT JOIN doctors d ON d.id = p.assignedDoctor WHERE p.id = ?', [clean(id, 50)]
  );
  if (!rows.length) throw new HttpError(404, 'Patient not found');
  return rows[0];
};

const fullHistory = async (id) => {
  const patient = await loadPatient(id);
  const [appointments] = await pool.query('SELECT * FROM appointments WHERE patientId = ? ORDER BY date DESC, createdAt DESC', [patient.id]);
  const [prescriptions] = await pool.query(
    `SELECT pr.*, COALESCE(d.name, pr.doctorName) AS doctorName, d.qualification AS doctorQualification, d.specialization AS doctorSpecialization FROM prescriptions pr LEFT JOIN doctors d ON d.id = pr.doctorId
     WHERE pr.patientId = ? ORDER BY pr.createdAt DESC`, [patient.id]
  );
  const [medicalHistory] = await pool.query('SELECT *, condition_name AS `condition` FROM medical_history WHERE patientId = ? ORDER BY date DESC', [patient.id]);
  const [invoices] = await pool.query('SELECT * FROM invoices WHERE patientId = ? ORDER BY createdAt DESC', [patient.id]);
  const [vitals] = await pool.query('SELECT * FROM vitals WHERE patientId = ? ORDER BY date DESC, appointmentId DESC', [patient.id]);
  const [files] = await pool.query('SELECT id, title, category, mime, size, uploadedBy, date FROM patient_files WHERE patientId = ? ORDER BY id DESC', [patient.id]);
  return { vitals: vitals.map(asVitals), files, patient, appointments, prescriptions: prescriptions.map(parseMedicines), medicalHistory, invoices: invoices.map(asInvoice) };
};

const getAllPatients = handle(async (_req, res) => {
  const [rows] = await pool.query(
    `SELECT p.*, d.name AS doctorName, (SELECT COUNT(*) FROM user_credentials c WHERE c.userId = p.id AND c.role = 'patient') AS hasLogin
     FROM patients p LEFT JOIN doctors d ON d.id = p.assignedDoctor ORDER BY p.createdAt DESC, p.id DESC`
  );
  res.json({ success: true, count: rows.length, data: rows });
});

const getPatientById = handle(async (req, res) => res.json({ success: true, data: await loadPatient(req.params.id) }));
const getFullHistory = handle(async (req, res) => res.json({ success: true, ...(await fullHistory(req.params.id)) }));

const checkDoctor = async (value) => {
  const id = clean(value, 50);
  if (!id) return null;
  const [rows] = await pool.query('SELECT 1 FROM doctors WHERE id = ?', [id]);
  if (!rows.length) throw new HttpError(400, 'Choose a doctor from the list');
  return id;
};

const registerPatient = handle(async (req, res) => {
  const b = req.body || {};
  if (!clean(b.name)) throw new HttpError(400, 'Patient name is required');
  const doctorId = await checkDoctor(b.assignedDoctorId || b.assignedDoctor);
  const { id, created } = await findOrCreatePatient({
    ...b, phone: validate.phone(b.phone, { required: true }), email: validate.email(b.email), age: validate.age(b.age), assignedDoctor: doctorId,
  });
  if (!created) throw new HttpError(409, `${clean(b.name)} is already registered as ${id}`);
  await notificationService.create({ title: 'New patient', message: `${clean(b.name)} was registered as ${id}.`, targetRole: 'admin', fromUser: req.user.name });
  if (doctorId) {
    await notificationService.create({ title: 'New patient assigned', message: `${clean(b.name)} (${id}) is assigned to you.`, toUser: doctorId, targetRole: 'doctor', fromUser: req.user.name });
  }
  res.status(201).json({ success: true, message: 'Patient registered', id });
});

const EDITABLE = { name: 120, email: 190, phone: 30, emergencyContact: 30, gender: 20, address: 1000, bloodGroup: 10, assignedDoctor: 50, status: 20 };
const updatePatient = handle(async (req, res) => {
  const patient = await loadPatient(req.params.id);
  const b = req.body || {};
  const set = {};
  // Only the fields that were sent change; the rest stay as they are.
  for (const [field, max] of Object.entries(EDITABLE)) if (field in b) set[field] = clean(b[field], max);
  // Checked only when changed, so an old record with a bad value can still be edited.
  if ('age' in b) set.age = validate.age(b.age);
  if ('email' in set && set.email !== patient.email) validate.email(set.email);
  if ('phone' in set && set.phone !== patient.phone) validate.phone(set.phone);
  if ('status' in set && !['Active', 'Inactive'].includes(set.status)) throw new HttpError(400, 'Choose a status');
  if ('assignedDoctor' in set) await checkDoctor(set.assignedDoctor);
  if ('isSentinel' in b) set.isSentinel = b.isSentinel ? 1 : 0;
  if ('name' in set && !set.name) throw new HttpError(400, 'Patient name is required');
  if (('name' in set && set.name !== patient.name) || ('phone' in set && set.phone !== patient.phone)) {
    const same = await findSamePerson(set.name ?? patient.name, set.phone ?? patient.phone, null);
    if (same && same.id !== patient.id) throw new HttpError(409, `${same.name} with this phone is already registered as ${same.id}`);
  }
  const keys = Object.keys(set);
  if (keys.length) {
    await pool.query(`UPDATE patients SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`, [...keys.map((k) => set[k]), patient.id]);
  }
  res.json({ success: true, message: 'Patient updated' });
});

const deletePatient = handle(async (req, res) => {
  const patient = await loadPatient(req.params.id);
  const [[{ n }]] = await pool.query(
    `SELECT (SELECT COUNT(*) FROM appointments WHERE patientId = ?) + (SELECT COUNT(*) FROM prescriptions WHERE patientId = ?)
      + (SELECT COUNT(*) FROM invoices WHERE patientId = ?) + (SELECT COUNT(*) FROM patient_files WHERE patientId = ?) AS n`, [patient.id, patient.id, patient.id, patient.id]
  );
  if (n) throw new HttpError(409, 'This patient has visits, prescriptions, files or bills. Set the status to Inactive instead of deleting.');
  await pool.query("DELETE FROM user_credentials WHERE userId = ? AND role = 'patient'", [patient.id]);
  await pool.query('DELETE FROM dental_chart WHERE patientId = ?', [patient.id]);
  await pool.query('DELETE FROM medical_history WHERE patientId = ?', [patient.id]);
  await pool.query('DELETE FROM patients WHERE id = ?', [patient.id]);
  res.json({ success: true, message: 'Patient deleted' });
});

// Reception checks who the person is, then sets up their portal login.
const setPortalLogin = handle(async (req, res) => {
  const patient = await loadPatient(req.params.id);
  const username = validate.email(req.body?.username, { required: true });
  checkPassword(req.body?.password);
  const [taken] = await pool.query('SELECT userId, role, isDemo FROM user_credentials WHERE username = ?', [username]);
  if (taken.length && (taken[0].userId !== patient.id || taken[0].role !== 'patient')) throw new HttpError(409, 'That email is already used for another login');
  if (taken[0]?.isDemo) throw new HttpError(400, 'The demo login cannot be changed here');
  await pool.query(
    `INSERT INTO user_credentials (userId, username, password, role) VALUES (?, ?, ?, 'patient')
     ON DUPLICATE KEY UPDATE username = VALUES(username), password = VALUES(password), tokenVersion = tokenVersion + 1`,
    [patient.id, username, await bcrypt.hash(req.body.password, 10)]
  );
  res.json({ success: true, message: 'Portal login is ready' });
});

const getMedicalHistory = handle(async (req, res) => {
  const [rows] = await pool.query('SELECT *, condition_name AS `condition` FROM medical_history WHERE patientId = ? ORDER BY date DESC', [clean(req.params.patientId, 50)]);
  res.json({ success: true, count: rows.length, data: rows });
});
const historyFields = (b) => {
  if (!clean(b?.condition)) throw new HttpError(400, 'Enter the condition');
  return [clean(b.condition, 255), clean(b.notes, 2000), isDate(b.date) ? b.date : today()];
};
const addMedicalHistory = handle(async (req, res) => {
  const patient = await loadPatient(req.params.patientId);
  await pool.query('INSERT INTO medical_history (condition_name, notes, date, patientId) VALUES (?, ?, ?, ?)', [...historyFields(req.body), patient.id]);
  res.status(201).json({ success: true, message: 'Record added' });
});
const updateMedicalHistory = handle(async (req, res) => {
  const [r] = await pool.query('UPDATE medical_history SET condition_name = ?, notes = ?, date = ? WHERE id = ?', [...historyFields(req.body), req.params.id]);
  if (!r.affectedRows) throw new HttpError(404, 'Record not found');
  res.json({ success: true, message: 'Record updated' });
});
const deleteMedicalHistory = handle(async (req, res) => {
  await pool.query('DELETE FROM medical_history WHERE id = ?', [req.params.id]);
  res.json({ success: true, message: 'Record deleted' });
});

const getDentalChart = handle(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM dental_chart WHERE patientId = ?', [clean(req.params.patientId, 50)]);
  res.json(rows);
});
const updateDentalChart = handle(async (req, res) => {
  const patient = await loadPatient(req.params.patientId);
  const { toothId, status, treatment, notes } = req.body || {};
  if (!/^[1-4][1-8]$/.test(String(toothId))) throw new HttpError(400, 'Choose a tooth');
  await pool.query(
    `INSERT INTO dental_chart (patientId, toothId, status, treatment, notes) VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE status = VALUES(status), treatment = VALUES(treatment), notes = VALUES(notes)`,
    [patient.id, toothId, clean(status, 50) || 'normal', clean(treatment, 1000), clean(notes, 2000)]
  );
  res.json({ success: true, message: 'Dental chart updated' });
});

// Patient portal: always the logged-in patient's own record.
const getMyRecord = handle(async (req, res) => {
  const all = await fullHistory(req.user.id);
  const { id, name, email, phone, age, gender, bloodGroup, address, doctorName, lastVisit } = all.patient;
  res.json({ success: true, ...all, patient: { id, name, email, phone, age, gender, bloodGroup, address, doctorName, lastVisit } });
});

module.exports = {
  getAllPatients, getPatientById, getFullHistory, registerPatient, updatePatient, deletePatient, setPortalLogin,
  getMedicalHistory, addMedicalHistory, updateMedicalHistory, deleteMedicalHistory, getDentalChart, updateDentalChart, getMyRecord,
};
