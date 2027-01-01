const { pool } = require('../config/db');
const { sendConfirmationEmail, sendClinicNotificationEmail } = require('../mailer');
const { getNextId } = require('../services/sequenceService');
const notificationService = require('../services/notificationService');
const { createPatient, findByContact } = require('../services/patientService');
const { HttpError, handle, clean, phoneKey } = require('../utils/http');
const { today, isDate, addDays } = require('../utils/clinicTime');
const { slotsForDoctor, isPast, bySlot } = require('../utils/slots');
const { normalizeStatus } = require('../utils/status');

const ACTIVE = ['Scheduled', 'Waiting', 'In Progress'];
const PUBLIC_DOCTOR = 'id, name, specialization, qualification, experience, image, workingHoursStart, workingHoursEnd, slotDuration';

const getDoctor = async (id) => {
  const [rows] = await pool.query(`SELECT ${PUBLIC_DOCTOR} FROM doctors WHERE id = ?`, [clean(id, 50)]);
  if (!rows.length) throw new HttpError(400, 'Please choose a doctor');
  return rows[0];
};

// Runs fn while holding that doctor's slot, so two people can never book it together.
const withSlot = async (doctorId, date, timeSlot, ignoreId, fn) => {
  const connection = await pool.getConnection();
  const lock = `slot:${doctorId}:${date}:${timeSlot}`.slice(0, 64);
  try {
    const [[{ ok }]] = await connection.query('SELECT GET_LOCK(?, 10) AS ok', [lock]);
    if (!ok) throw new HttpError(503, 'Please try again');
    const [rows] = await connection.query(
      "SELECT id FROM appointments WHERE doctorId = ? AND date = ? AND timeSlot = ? AND status NOT IN ('Cancelled', 'No Show') AND id <> ? LIMIT 1",
      [doctorId, date, timeSlot, ignoreId || '']
    );
    if (rows.length) throw new HttpError(409, 'This slot is already booked. Please choose another time.');
    return await fn(connection);
  } finally {
    await connection.query('SELECT RELEASE_LOCK(?)', [lock]).catch(() => {});
    connection.release();
  }
};

const checkSlot = (doctor, date, timeSlot) => {
  if (!isDate(date)) throw new HttpError(400, 'Please choose a date');
  if (date > addDays(today(), 365)) throw new HttpError(400, 'Please choose a date within the next year');
  if (!slotsForDoctor(doctor).includes(timeSlot)) throw new HttpError(400, 'Please choose one of the available times');
  if (isPast(date, timeSlot)) throw new HttpError(400, 'That time has already passed. Please choose another.');
};

const getDoctors = handle(async (_req, res) => {
  const [rows] = await pool.query(`SELECT ${PUBLIC_DOCTOR} FROM doctors ORDER BY name`);
  res.json(rows);
});

const getAvailableSlots = handle(async (req, res) => {
  const { date, doctorId } = req.query;
  if (!isDate(date)) throw new HttpError(400, 'Please choose a date');
  const doctor = await getDoctor(doctorId);
  const [rows] = await pool.query(
    "SELECT timeSlot FROM appointments WHERE date = ? AND doctorId = ? AND status NOT IN ('Cancelled', 'No Show')", [date, doctor.id]
  );
  const booked = new Set(rows.map((r) => r.timeSlot));
  res.json({
    success: true,
    slots: slotsForDoctor(doctor).map((time) => ({ time, isAvailable: !booked.has(time) && !isPast(date, time) })),
  });
});

const createAppointment = handle(async (req, res) => {
  const body = req.body || {};
  const isDesk = ['admin', 'staff', 'doctor'].includes(req.user?.role);
  const doctor = await getDoctor(req.user?.role === 'doctor' ? req.user.id : body.doctorId);
  const { date, timeSlot } = body;
  checkSlot(doctor, date, timeSlot);
  const treatmentType = clean(body.treatmentType);
  if (!treatmentType) throw new HttpError(400, 'Please choose the type of visit');

  let patient = null;
  if (req.user?.role === 'patient' || (isDesk && body.patientId)) {
    const id = req.user.role === 'patient' ? req.user.id : clean(body.patientId, 50);
    const [rows] = await pool.query('SELECT * FROM patients WHERE id = ?', [id]);
    if (!rows.length) throw new HttpError(400, 'Patient not found');
    [patient] = rows;
  }
  const name = patient?.name || clean(body.patientName, 120);
  const phone = patient?.phone || clean(body.patientPhone, 30);
  const email = patient?.email || clean(body.patientEmail);
  if (!name) throw new HttpError(400, 'Please enter the patient name');
  if (!patient && phoneKey(phone).length !== 10) throw new HttpError(400, 'Please enter a valid 10-digit phone number');

  const existing = patient || await findByContact(phone, email);
  const appointment = await withSlot(doctor.id, date, timeSlot, null, async (connection) => {
    const patientId = existing?.id || await createPatient({ name, phone, email, assignedDoctor: doctor.id }, connection);
    const id = await getNextId('appointment_id', 'AHM', connection);
    await connection.query(
      `INSERT INTO appointments (id, patientId, patientName, patientEmail, patientPhone, doctorId, doctorName, date, timeSlot, time, treatmentType, status, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Scheduled', ?)`,
      [id, patientId, name, email, phone, doctor.id, doctor.name, date, timeSlot, timeSlot.split(' - ')[0], treatmentType, clean(body.problem, 1000)]
    );
    return { id, patientName: name, patientEmail: email, patientPhone: phone, doctorId: doctor.id, doctorName: doctor.name, date, timeSlot, treatmentType };
  });

  // Emails go out in the background; a slow mail server must not hold up the booking.
  sendConfirmationEmail(appointment).catch((e) => console.error('mail.warn:', e.message));
  sendClinicNotificationEmail(appointment).catch((e) => console.error('mail.warn:', e.message));
  const note = { type: 'info', title: 'New appointment', message: `${name} booked ${date}, ${timeSlot} with ${doctor.name}.` };
  await notificationService.create({ ...note, toUser: doctor.id, targetRole: 'doctor' });
  await notificationService.create({ ...note, targetRole: 'admin' });
  if (!isDesk) await notificationService.create({ ...note, targetRole: 'staff' });

  res.status(201).json({ success: true, message: 'Appointment booked', appointment });
});

// Anyone holding the booking ID can look it up, so it shows no full name and no treatment.
const trackAppointment = handle(async (req, res) => {
  const [rows] = await pool.query('SELECT id, patientName, doctorName, date, timeSlot, status, tokenNumber FROM appointments WHERE id = ?',
    [clean(req.params.id, 50)]);
  if (!rows.length) throw new HttpError(404, 'Appointment not found');
  res.json({ ...rows[0], patientName: shortName(rows[0].patientName) });
});

const shortName = (name) => {
  const [first = 'Patient', ...rest] = String(name || '').trim().split(/\s+/);
  const last = rest.pop();
  return last ? `${first} ${last[0].toUpperCase()}.` : first;
};

const listAppointments = handle(async (req, res) => {
  const where = [];
  const args = [];
  if (req.user.role === 'doctor') { where.push('a.doctorId = ?'); args.push(req.user.id); }
  const [rows] = await pool.query(
    `SELECT a.*, p.isSentinel FROM appointments a LEFT JOIN patients p ON p.id = a.patientId
     ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY a.date DESC`, args
  );
  rows.sort((a, b) => b.date.localeCompare(a.date) || bySlot(a, b));
  res.json({ success: true, count: rows.length, data: rows });
});

const loadOwned = async (req) => {
  const [rows] = await pool.query('SELECT * FROM appointments WHERE id = ?', [clean(req.params.id, 50)]);
  const appt = rows[0];
  const hidden = appt && ((req.user.role === 'doctor' && appt.doctorId !== req.user.id)
    || (req.user.role === 'patient' && appt.patientId !== req.user.id));
  if (!appt || hidden) throw new HttpError(404, 'Appointment not found');
  return appt;
};

const giveToken = async (appt) => {
  const connection = await pool.getConnection();
  const lock = `token:${appt.date}`;
  try {
    await connection.query('SELECT GET_LOCK(?, 10)', [lock]);
    const [[{ last }]] = await connection.query('SELECT MAX(tokenNumber) AS last FROM appointments WHERE date = ?', [appt.date]);
    await connection.query(
      'UPDATE appointments SET tokenNumber = COALESCE(tokenNumber, ?), checkedInAt = COALESCE(checkedInAt, ?) WHERE id = ?',
      [Number(last || 0) + 1, new Date(), appt.id]
    );
  } finally {
    await connection.query('SELECT RELEASE_LOCK(?)', [lock]).catch(() => {});
    connection.release();
  }
};

const updateAppointmentStatus = handle(async (req, res) => {
  const status = normalizeStatus(req.body?.status);
  if (!status) throw new HttpError(400, 'Unknown status');
  const appt = await loadOwned(req);
  if (appt.status === status) return res.json({ success: true, message: 'No change', data: appt });

  const now = new Date();
  if (['Waiting', 'In Progress'].includes(status)) {
    if (appt.date !== today()) throw new HttpError(400, 'Only today\'s appointments can be checked in or started');
    await giveToken(appt);
  }
  const reopening = ['Cancelled', 'No Show'].includes(appt.status) && ACTIVE.includes(status);
  const write = (db) => db.query(
    `UPDATE appointments SET status = ?,
       startedAt = ${status === 'In Progress' ? '?' : ['Scheduled', 'Waiting'].includes(status) ? 'NULL' : 'startedAt'},
       calledAt = ${status === 'In Progress' ? '?' : status === 'Waiting' ? 'NULL' : 'calledAt'},
       completedAt = ${status === 'Completed' ? '?' : 'NULL'}
     WHERE id = ?`,
    [status, ...(status === 'In Progress' ? [now, now] : []), ...(status === 'Completed' ? [now] : []), appt.id]
  );
  if (reopening) await withSlot(appt.doctorId, appt.date, appt.timeSlot, appt.id, write);
  else await write(pool);

  if (status === 'Completed' && appt.patientId) {
    await pool.query('UPDATE patients SET lastVisit = ? WHERE id = ?', [appt.date, appt.patientId]);
  }
  if (req.user.role !== 'doctor') {
    const arrived = status === 'Waiting';
    await notificationService.create({
      type: arrived ? 'warning' : 'info',
      title: arrived ? 'Patient arrived' : 'Appointment updated',
      message: arrived ? `${appt.patientName} has arrived and is waiting for you.` : `${appt.patientName}, ${appt.date} ${appt.timeSlot}: ${status}.`,
      toUser: appt.doctorId, targetRole: 'doctor', priority: arrived ? 'urgent' : 'normal', fromUser: req.user.name,
    });
  }
  const [[updated]] = await pool.query('SELECT * FROM appointments WHERE id = ?', [appt.id]);
  return res.json({ success: true, message: 'Status updated', data: updated });
});

const cancelOwn = handle(async (req, res) => {
  const appt = await loadOwned(req);
  if (appt.status !== 'Scheduled' || isPast(appt.date, appt.timeSlot)) throw new HttpError(400, 'This appointment can no longer be cancelled online. Please call the clinic.');
  await pool.query("UPDATE appointments SET status = 'Cancelled' WHERE id = ?", [appt.id]);
  const note = { type: 'warning', title: 'Appointment cancelled', message: `${appt.patientName} cancelled ${appt.date}, ${appt.timeSlot}.`, fromUser: 'Patient portal' };
  await notificationService.create({ ...note, toUser: appt.doctorId, targetRole: 'doctor' });
  await notificationService.create({ ...note, targetRole: 'staff' });
  res.json({ success: true, message: 'Appointment cancelled' });
});

// Calls a waiting patient (or calls again): the TV announces the token.
const callPatient = handle(async (req, res) => {
  const appt = await loadOwned(req);
  if (appt.date !== today() || !['Waiting', 'In Progress'].includes(appt.status)) {
    throw new HttpError(400, 'Only a patient who has checked in today can be called');
  }
  await pool.query('UPDATE appointments SET calledAt = ? WHERE id = ?', [new Date(), appt.id]);
  res.json({ success: true, message: `Token ${appt.tokenNumber} called` });
});

const rescheduleAppointment = handle(async (req, res) => {
  const appt = await loadOwned(req);
  if (!['Scheduled', 'Waiting'].includes(appt.status)) throw new HttpError(400, `This appointment is ${appt.status.toLowerCase()} and cannot be moved`);
  const { date, timeSlot } = req.body || {};
  checkSlot(await getDoctor(appt.doctorId), date, timeSlot);
  await withSlot(appt.doctorId, date, timeSlot, appt.id, (db) => db.query(
    `UPDATE appointments SET date = ?, timeSlot = ?, time = ?, status = 'Scheduled', reminderSent = 0,
       tokenNumber = NULL, checkedInAt = NULL, calledAt = NULL WHERE id = ?`,
    [date, timeSlot, timeSlot.split(' - ')[0], appt.id]
  ));
  const note = { type: 'warning', title: 'Appointment moved', message: `${appt.patientName} moved to ${date}, ${timeSlot}.`, fromUser: req.user.name };
  await notificationService.create({ ...note, toUser: appt.doctorId, targetRole: 'doctor' });
  await notificationService.create({ ...note, targetRole: 'admin' });
  res.json({ success: true, message: 'Appointment rescheduled' });
});

const todaysQueue = async (doctorId) => {
  const [rows] = await pool.query(
    `SELECT a.*, p.isSentinel, COALESCE(d.slotDuration, 30) AS slotDuration
     FROM appointments a LEFT JOIN patients p ON p.id = a.patientId LEFT JOIN doctors d ON d.id = a.doctorId
     WHERE a.date = ? AND a.status NOT IN ('Cancelled') ${doctorId ? 'AND a.doctorId = ?' : ''}`,
    doctorId ? [today(), doctorId] : [today()]
  );
  rows.sort((a, b) => (a.tokenNumber ?? 1e9) - (b.tokenNumber ?? 1e9) || bySlot(a, b));
  addWaits(rows);
  return rows;
};

// Wait = people ahead for the same doctor x that doctor's real average visit today (or the slot length).
const addWaits = (rows) => {
  const byDoctor = new Map();
  rows.forEach((r) => byDoctor.set(r.doctorId, [...(byDoctor.get(r.doctorId) || []), r]));
  for (const list of byDoctor.values()) {
    const visits = list.filter((r) => r.startedAt && r.completedAt)
      .map((r) => (new Date(r.completedAt) - new Date(r.startedAt)) / 60000).filter((m) => m >= 1);
    const average = visits.length ? visits.reduce((a, b) => a + b, 0) / visits.length : Number(list[0].slotDuration);
    const current = list.find((r) => r.status === 'In Progress');
    const spent = current?.startedAt ? (Date.now() - new Date(current.startedAt)) / 60000 : 0;
    let wait = current ? Math.max(0, average - spent) : 0;
    list.filter((r) => r.status === 'Waiting').forEach((r) => { r.waitMinutes = Math.round(wait / 5) * 5; wait += average; });
  }
};

const getLiveQueue = handle(async (req, res) => {
  res.json({ success: true, data: await todaysQueue(req.user.role === 'doctor' ? req.user.id : null) });
});

const getTvQueue = handle(async (_req, res) => {
  const rows = await todaysQueue();
  const view = (r) => ({
    id: r.id, token: r.tokenNumber, name: shortName(r.patientName), doctorName: r.doctorName,
    status: r.status, calledAt: r.calledAt, waitMinutes: r.waitMinutes ?? null,
  });
  res.json({
    success: true,
    serving: rows.filter((r) => r.status === 'In Progress').map(view),
    waiting: rows.filter((r) => r.status === 'Waiting').map(view),
    upcoming: rows.filter((r) => r.status === 'Scheduled').length,
  });
});

const deskStats = async (doctorId) => {
  const from = today();
  const own = doctorId ? 'AND a.doctorId = ?' : '';
  const [rows] = await pool.query(
    `SELECT a.*, p.isSentinel FROM appointments a LEFT JOIN patients p ON p.id = a.patientId
     WHERE a.date >= ? AND a.date <= ? ${own}`, [from, addDays(from, 7), ...(doctorId ? [doctorId] : [])]
  );
  rows.sort(bySlot);
  const todayAppointments = rows.filter((r) => r.date === from);
  const count = (s) => todayAppointments.filter((a) => a.status === s).length;
  return {
    todayAppointments,
    upcomingAppointments: rows.filter((r) => r.date > from),
    stats: { total: todayAppointments.length, scheduled: count('Scheduled'), waiting: count('Waiting'), inProgress: count('In Progress'), completed: count('Completed') },
  };
};

const getStaffDashboardStats = handle(async (_req, res) => res.json({ success: true, ...(await deskStats()) }));

module.exports = {
  getDoctors, getAvailableSlots, createAppointment, trackAppointment, listAppointments, updateAppointmentStatus,
  cancelOwn, callPatient, rescheduleAppointment, getLiveQueue, getTvQueue, getStaffDashboardStats, deskStats, loadOwned,
};
