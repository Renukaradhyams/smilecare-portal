const { pool } = require('../config/db');
const notificationService = require('../services/notificationService');
const { HttpError, handle, clean } = require('../utils/http');
const { today } = require('../utils/clinicTime');
const { toMinutes } = require('../utils/slots');
const { checkFollowUp } = require('./careController');
const { deskStats } = require('./appointmentsController');

const getDoctorDashboardStats = handle(async (req, res) => {
  const doctorId = req.user.id;
  const desk = await deskStats(doctorId);
  const [patients] = await pool.query(
    'SELECT p.* FROM patients p WHERE p.assignedDoctor = ? OR p.id IN (SELECT patientId FROM appointments WHERE doctorId = ?) ORDER BY p.name',
    [doctorId, doctorId]
  );
  const [[{ minutes }]] = await pool.query(
    'SELECT AVG(TIMESTAMPDIFF(MINUTE, startedAt, completedAt)) AS minutes FROM appointments WHERE doctorId = ? AND startedAt IS NOT NULL AND completedAt IS NOT NULL',
    [doctorId]
  );
  res.json({
    success: true,
    stats: {
      totalPatients: patients.length, todayAppointments: desk.todayAppointments.length,
      activeCases: desk.stats.inProgress, waiting: desk.stats.waiting,
      avgVisitMinutes: minutes === null ? null : Math.round(Number(minutes)),
    },
    appointments: desk.todayAppointments,
    upcomingAppointments: desk.upcomingAppointments,
    patients,
  });
});

const createPrescription = handle(async (req, res) => {
  const b = req.body || {};
  const [patients] = await pool.query('SELECT id, name FROM patients WHERE id = ?', [clean(b.patientId, 50)]);
  if (!patients.length) throw new HttpError(400, 'Choose a patient');
  const diagnosis = clean(b.diagnosis, 4000);
  const treatmentPlan = clean(b.treatmentPlan, 4000);
  const followUpDate = checkFollowUp(b.followUpDate);
  const wanted = Array.isArray(b.medicines) ? b.medicines : [];
  if (!wanted.length && !diagnosis && !treatmentPlan && !followUpDate) throw new HttpError(400, 'Enter a diagnosis, a treatment plan or a medicine');

  // Names and prices come from the medicine list, not from the browser.
  const medicines = [];
  for (const item of wanted) {
    const [rows] = await pool.query('SELECT id, name, price, expiry FROM medicines WHERE id = ?', [clean(item.id, 50)]);
    if (!rows.length) throw new HttpError(400, 'One of the medicines is no longer in the list');
    if (rows[0].expiry && rows[0].expiry < today()) throw new HttpError(409, `${rows[0].name} has expired. Choose another medicine.`);
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 1000) throw new HttpError(400, `Enter a valid quantity for ${rows[0].name}`);
    medicines.push({ id: rows[0].id, name: rows[0].name, dosage: clean(item.dosage, 100), duration: clean(item.duration, 100), quantity, price: Number(rows[0].price) });
  }
  const totalAmount = medicines.reduce((sum, m) => sum + m.price * m.quantity, 0);
  const id = `RX${Date.now()}`;
  await pool.query(
    `INSERT INTO prescriptions (id, patientId, patientName, doctorId, doctorName, date, medicines, totalAmount, diagnosis, treatmentPlan, status, followUpDate)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, patients[0].id, patients[0].name, req.user.id, req.user.name, today(), JSON.stringify(medicines), totalAmount,
      diagnosis, treatmentPlan, medicines.length ? 'Pending' : 'No Medicines', followUpDate]
  );
  if (medicines.length) {
    await notificationService.create({
      type: 'success', title: 'New prescription', message: `${patients[0].name}: ${medicines.length} medicine(s) to prepare.`,
      fromUser: req.user.name, targetRole: 'pharmacist', priority: 'urgent',
    });
  }
  res.status(201).json({ success: true, message: 'Saved', id, totalAmount });
});

// Admin: manage doctors
const doctorFields = (b) => {
  const name = clean(b.name, 120);
  const specialization = clean(b.specialization, 120);
  if (!name || !specialization) throw new HttpError(400, 'Name and specialization are required');
  const start = clean(b.workingHoursStart, 20) || '04:30 PM';
  const end = clean(b.workingHoursEnd, 20) || '09:00 PM';
  if (toMinutes(start) === null || toMinutes(end) === null || toMinutes(start) >= toMinutes(end)) throw new HttpError(400, 'Closing time must be after opening time');
  const slot = Number(b.slotDuration) || 30;
  if (slot < 5 || slot > 240) throw new HttpError(400, 'Visit length must be between 5 and 240 minutes');
  return { name, specialization, qualification: clean(b.qualification), experience: clean(b.experience, 60), phone: clean(b.phone, 30), image: clean(b.image, 2000), workingHoursStart: start, workingHoursEnd: end, slotDuration: slot };
};

const listDoctors = handle(async (_req, res) => {
  const [rows] = await pool.query('SELECT * FROM doctors ORDER BY name');
  res.json({ success: true, count: rows.length, data: rows });
});
const createDoctor = handle(async (req, res) => {
  const id = `d${Date.now()}`;
  await pool.query('INSERT INTO doctors SET ?', [{ id, ...doctorFields(req.body || {}) }]);
  res.status(201).json({ success: true, message: 'Doctor added', id });
});
const updateDoctor = handle(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM doctors WHERE id = ?', [req.params.id]);
  if (!rows.length) throw new HttpError(404, 'Doctor not found');
  const fields = doctorFields({ ...rows[0], ...req.body });
  await pool.query('UPDATE doctors SET ? WHERE id = ?', [fields, req.params.id]);
  await pool.query("UPDATE appointments SET doctorName = ? WHERE doctorId = ? AND status IN ('Scheduled', 'Waiting', 'In Progress')", [fields.name, req.params.id]);
  res.json({ success: true, message: 'Doctor updated' });
});
const deleteDoctor = handle(async (req, res) => {
  const [[{ n }]] = await pool.query(
    "SELECT COUNT(*) AS n FROM appointments WHERE doctorId = ? AND date >= ? AND status IN ('Scheduled', 'Waiting', 'In Progress')", [req.params.id, today()]
  );
  if (n) throw new HttpError(409, `This doctor has ${n} upcoming appointment(s). Move or cancel them first.`);
  await pool.query("DELETE FROM user_credentials WHERE userId = ? AND role = 'doctor'", [req.params.id]);
  await pool.query('UPDATE patients SET assignedDoctor = NULL WHERE assignedDoctor = ?', [req.params.id]);
  await pool.query('DELETE FROM closures WHERE doctorId = ?', [req.params.id]);
  await pool.query('DELETE FROM doctors WHERE id = ?', [req.params.id]);
  res.json({ success: true, message: 'Doctor deleted' });
});

module.exports = { getDoctorDashboardStats, createPrescription, listDoctors, createDoctor, updateDoctor, deleteDoctor };
