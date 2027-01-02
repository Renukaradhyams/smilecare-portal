const { pool } = require('../config/db');

// What each action is called in the admin's activity list. Only actions listed here are recorded.
const LABELS = {
  'POST /admin/appointments': 'Booked an appointment', 'POST /admin/walk-in': 'Added a walk-in',
  'PATCH /admin/appointments/:id/status': 'Changed a visit to', 'PATCH /admin/appointments/:id/reschedule': 'Moved an appointment',
  'POST /admin/appointments/:id/vitals': 'Entered vitals',
  'POST /patient/appointments': 'Booked online', 'POST /patient/appointments/:id/cancel': 'Cancelled own appointment',
  'POST /admin/patients': 'Registered a patient', 'PATCH /admin/patients/:id': 'Changed patient details', 'DELETE /admin/patients/:id': 'Deleted a patient',
  'POST /admin/patients/:id/portal-login': 'Set a patient login', 'POST /admin/patients/:id/files': 'Added a file', 'DELETE /files/:id': 'Deleted a file',
  'POST /admin/patients/:patientId/dental-chart': 'Changed a dental chart', 'POST /admin/patients/:patientId/medical-history': 'Added medical history',
  'PATCH /admin/medical-history/:id': 'Changed medical history', 'DELETE /admin/medical-history/:id': 'Deleted medical history',
  'POST /doctor/prescription': 'Wrote a prescription', 'PATCH /pharmacist/prescriptions/:id/status': 'Changed a prescription to', 'POST /follow-ups/:id/done': 'Closed a follow-up',
  'POST /pharmacist/medicines': 'Added a medicine', 'PATCH /pharmacist/medicines/:id': 'Changed a medicine', 'POST /pharmacist/medicines/:id/stock': 'Changed stock by', 'DELETE /pharmacist/medicines/:id': 'Deleted a medicine',
  'POST /billing': 'Made a bill', 'POST /billing/:id/pay': 'Took a payment', 'POST /billing/:id/cancel': 'Cancelled a bill', 'POST /billing/:id/refund': 'Refunded a bill',
  'POST /services': 'Added to the price list', 'PATCH /services/:id': 'Changed the price list', 'DELETE /services/:id': 'Removed from the price list',
  'POST /closures': 'Added a holiday or leave', 'DELETE /closures/:id': 'Removed a holiday or leave',
  'POST /admin/doctors': 'Added a doctor', 'PATCH /admin/doctors/:id': 'Changed a doctor', 'DELETE /admin/doctors/:id': 'Deleted a doctor',
  'POST /admin/credentials': 'Set a staff login', 'DELETE /admin/credentials/:id': 'Deleted a staff login', 'POST /admin/demo-data': 'Replaced all records with demo data', 'PUT /admin/settings': 'Changed settings', 'POST /change-password': 'Changed own password',
};

const activity = (req, res, next) => {
  if (req.method === 'GET') return next();
  let created;
  const json = res.json.bind(res);
  res.json = (body) => { created = body?.id || body?.appointment?.id; return json(body); };
  res.on('finish', () => {
    const label = LABELS[`${req.method} ${req.route?.path}`];
    if (!label || res.statusCode >= 400) return;
    const detail = / to$| by$/.test(label) ? ` ${req.body?.status ?? req.body?.change}` : '';
    const target = req.params?.id || req.params?.patientId || created || req.body?.patientId || null;
    pool.query('INSERT INTO activity_log (userName, role, action, target) VALUES (?, ?, ?, ?)',
      [req.user.name || 'Unknown', req.user.role, `${label}${detail}`.slice(0, 190), target === null ? null : String(target).slice(0, 60)])
      .catch((e) => console.error('activity.warn:', e.message));
  });
  return next();
};

module.exports = { activity };
