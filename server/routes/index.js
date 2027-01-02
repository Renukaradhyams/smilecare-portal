const express = require('express');
const { authenticate, allow } = require('../middleware/auth');
const { rateLimit } = require('../middleware/rateLimit');
const auth = require('../controllers/authController');
const appts = require('../controllers/appointmentsController');
const patients = require('../controllers/patientsController');
const doctors = require('../controllers/doctorsController');
const pharmacy = require('../controllers/pharmacistController');
const billing = require('../controllers/billingController');
const admin = require('../controllers/adminController');
const closures = require('../controllers/closuresController');
const care = require('../controllers/careController');
const { activity } = require('../middleware/activity');
const notes = require('../controllers/notificationController');

const api = express.Router();
const MINUTE = 60 * 1000;
const wait = 'Too many tries. Please wait a few minutes and try again.';

const loginLimit = rateLimit({
  windowMs: 15 * MINUTE, max: 10, message: wait, countOnly: (res) => res.statusCode === 401,
  key: (req) => `${req.ip}|${String(req.body?.email || '').toLowerCase().slice(0, 190)}`,
});
const loginIpLimit = rateLimit({ windowMs: 15 * MINUTE, max: 60, message: wait, countOnly: (res) => res.statusCode === 401 });
const formLimit = rateLimit({ windowMs: 60 * MINUTE, max: Number(process.env.FORM_LIMIT) || 20, message: wait, countOnly: (res) => res.statusCode < 400 });
const lookupLimit = rateLimit({ windowMs: 10 * MINUTE, max: 30, message: wait });

// ---------- Open to everyone ----------
api.get('/health', (_req, res) => res.json({ status: 'ok' }));
api.get('/clinic', admin.readPublicSettings);
api.get('/doctors', appts.getDoctors);
api.get('/available-slots', appts.getAvailableSlots);
api.get('/appointments/track/:id', lookupLimit, appts.trackAppointment);
api.post('/appointments', formLimit, appts.createAppointment);
api.post('/contact', formLimit, admin.submitContact);
api.post('/login', loginIpLimit, loginLimit, auth.login);
api.post('/register', formLimit, auth.registerPatientAccount);
api.get('/demo-login/:role', auth.demoUsername);

// ---------- Everything below needs a login ----------
api.use(authenticate);
api.use(activity);

api.get('/tv/queue', allow('display', 'staff', 'admin'), appts.getTvQueue);
api.use((req, res, next) => (req.user.role === 'display' ? res.status(403).json({ success: false, message: 'Not allowed' }) : next()));
api.post('/tv/token', allow('staff', 'admin'), auth.createTvToken);
api.post('/change-password', loginLimit, auth.changePassword);

// Patient portal
api.get('/patient/me', allow('patient'), patients.getMyRecord);
api.post('/patient/appointments', allow('patient'), appts.createAppointment);
api.post('/patient/appointments/:id/cancel', allow('patient'), appts.cancelOwn);

const clinical = allow('admin', 'staff', 'doctor');
const desk = allow('admin', 'staff');
const onlyAdmin = allow('admin');

// Appointments and queue
api.get('/admin/appointments', clinical, appts.listAppointments);
api.post('/admin/appointments', clinical, appts.createAppointment);
api.patch('/admin/appointments/:id/status', clinical, appts.updateAppointmentStatus);
api.patch('/admin/appointments/:id/reschedule', clinical, appts.rescheduleAppointment);
api.post('/admin/appointments/:id/call', clinical, appts.callPatient);
api.post('/admin/appointments/:id/vitals', clinical, care.saveVitals);
api.post('/admin/walk-in', desk, appts.addWalkIn);
api.get('/follow-ups', desk, care.listFollowUps);
api.post('/follow-ups/:id/done', desk, care.closeFollowUp);
api.get('/staff/live-queue', clinical, appts.getLiveQueue);
api.get('/staff/dashboard-stats', desk, appts.getStaffDashboardStats);

// Patient records
api.get('/admin/patients', clinical, patients.getAllPatients);
api.post('/admin/patients', desk, patients.registerPatient);
api.get('/admin/patients/:id', clinical, patients.getPatientById);
api.patch('/admin/patients/:id', desk, patients.updatePatient);
api.delete('/admin/patients/:id', onlyAdmin, patients.deletePatient);
api.post('/admin/patients/:id/portal-login', desk, patients.setPortalLogin);
api.get('/admin/patients/:id/full-history', clinical, patients.getFullHistory);
api.get('/admin/patients/:patientId/dental-chart', clinical, patients.getDentalChart);
api.post('/admin/patients/:patientId/dental-chart', clinical, patients.updateDentalChart);
api.get('/admin/patients/:patientId/medical-history', clinical, patients.getMedicalHistory);
api.post('/admin/patients/:patientId/medical-history', clinical, patients.addMedicalHistory);
api.patch('/admin/medical-history/:id', clinical, patients.updateMedicalHistory);
api.delete('/admin/medical-history/:id', clinical, patients.deleteMedicalHistory);

// Reports and X-rays. The size limit is checked before the file is read in.
const fileBody = express.raw({ type: 'application/octet-stream', limit: care.MAX_FILE });
api.post('/admin/patients/:id/files', clinical, (req, res, next) => fileBody(req, res, (err) => (err
  ? res.status(413).json({ success: false, message: 'The file is too big. The limit is 5 MB.' }) : next())), care.uploadFile);
api.get('/files/:id', allow('admin', 'staff', 'doctor', 'patient'), care.openFile);
api.delete('/files/:id', onlyAdmin, care.deleteFile);

// Doctor
api.get('/doctor/dashboard-stats', allow('doctor'), doctors.getDoctorDashboardStats);
api.post('/doctor/prescription', allow('doctor'), doctors.createPrescription);

// Pharmacy
const pharma = allow('admin', 'pharmacist');
api.get('/pharmacist/medicines', allow('admin', 'pharmacist', 'doctor'), pharmacy.getMedicines);
api.post('/pharmacist/medicines', pharma, pharmacy.createMedicine);
api.patch('/pharmacist/medicines/:id', pharma, pharmacy.updateMedicine);
api.post('/pharmacist/medicines/:id/stock', pharma, pharmacy.adjustStock);
api.delete('/pharmacist/medicines/:id', pharma, pharmacy.deleteMedicine);
api.get('/pharmacist/prescriptions', pharma, pharmacy.getAllPrescriptions);
api.patch('/pharmacist/prescriptions/:id/status', pharma, pharmacy.updatePrescriptionStatus);

// Billing
api.get('/billing/day', desk, billing.dayClosing);
api.get('/services', desk, billing.listServices);
api.post('/services', onlyAdmin, billing.addService);
api.patch('/services/:id', onlyAdmin, billing.updateService);
api.delete('/services/:id', onlyAdmin, billing.deleteService);
api.get('/billing', desk, billing.listInvoices);
api.post('/billing', desk, billing.addInvoice);
api.post('/billing/:id/pay', desk, billing.payInvoice);
api.post('/billing/:id/cancel', desk, billing.cancelInvoice);

api.post('/billing/:id/refund', onlyAdmin, billing.refundInvoice);

// Holidays and doctor leave
api.get('/closures', clinical, closures.listClosures);
api.post('/closures', desk, closures.addClosure);
api.delete('/closures/:id', desk, closures.removeClosure);

// Messages from the website
api.get('/messages', desk, admin.listMessages);
api.patch('/messages/:id', desk, admin.handleMessage);

// Notifications (always the logged-in person's own)
const staffOnly = allow('admin', 'staff', 'doctor', 'pharmacist');
api.get('/notifications', staffOnly, notes.getNotifications);
api.post('/notifications', staffOnly, notes.sendMessage);
api.patch('/notifications/read-all', staffOnly, notes.markAllRead);
api.patch('/notifications/clear-all', staffOnly, notes.clearAll);
api.patch('/notifications/:id/read', staffOnly, notes.markAsRead);

// Admin only
api.get('/admin/dashboard-stats', onlyAdmin, admin.getDashboardStats);
api.get('/admin/appointment-trends', onlyAdmin, admin.getAppointmentTrends);
api.get('/admin/low-stock', onlyAdmin, admin.getLowStockMedicines);
api.get('/admin/demo-data', onlyAdmin, admin.demoStatus);
api.post('/admin/demo-data', onlyAdmin, admin.resetDemoData);
api.get('/admin/activity', onlyAdmin, admin.listActivity);
api.get('/admin/reports', onlyAdmin, admin.getReports);
api.get('/admin/receptionists', desk, admin.getAllReceptionists);
api.get('/admin/doctors', desk, doctors.listDoctors);
api.post('/admin/doctors', onlyAdmin, doctors.createDoctor);
api.patch('/admin/doctors/:id', onlyAdmin, doctors.updateDoctor);
api.delete('/admin/doctors/:id', onlyAdmin, doctors.deleteDoctor);
api.get('/admin/credentials', onlyAdmin, admin.getAllCredentials);
api.post('/admin/credentials', onlyAdmin, admin.upsertCredentials);
api.get('/admin/credentials/users', onlyAdmin, admin.getUsersForCredentials);
api.delete('/admin/credentials/:id', onlyAdmin, admin.deleteCredentials);
api.get('/admin/settings', onlyAdmin, admin.readSettings);
api.put('/admin/settings', onlyAdmin, admin.writeSettings);

api.use((_req, res) => res.status(404).json({ success: false, message: 'Not found' }));

module.exports = api;
