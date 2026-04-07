const express = require('express');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const db = require('./db');
const { sendConfirmationEmail, sendReminderEmail } = require('./mailer');
const cron = require('node-cron');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'smilecare_secret_admin_key';

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is required in production');
}

if (process.env.TRUST_PROXY === '1') {
  app.set('trust proxy', 1);
}

const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('CORS not allowed for this origin'));
  },
}));
app.use(bodyParser.json());

// Serve static files from the Vite build directory
app.use(express.static(path.join(__dirname, '../dist')));

app.get('/api', (req, res) => {
  res.json({ message: 'SmileCare API is running', version: '1.0.0' });
});
app.get('/api/test-db', (req, res) => {
  try {
    const row = db.prepare('SELECT 1 AS db_ok').get();
    res.json({ success: true, message: 'Database connection successful', db: row.db_ok });
  } catch (error) {
    console.error('api.error: /api/test-db failed:', error.message);
    res.status(500).json({ success: false, message: 'Database connection failed' });
  }
});

app.get('/test-db', (req, res) => {
  return res.redirect('/api/test-db');
});

// Middleware to verify Admin JWT
const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ message: 'Access Denied' });

  try {
    const verified = jwt.verify(token.split(' ')[1], JWT_SECRET);
    req.admin = verified;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid Token' });
  }
};

// Admin Login
app.post('/api/admin/login', (req, res) => {
  const { email, password } = req.body;
  const admin = db.prepare('SELECT * FROM admins WHERE email = ?').get(email);

  if (!admin) return res.status(400).json({ message: 'Admin not found' });

  const validPassword = bcrypt.compareSync(password, admin.password);
  if (!validPassword) return res.status(400).json({ message: 'Invalid Password' });

  const token = jwt.sign({ id: admin.id, email: admin.email }, JWT_SECRET, { expiresIn: '1d' });
  res.json({ token, admin: { id: admin.id, name: admin.name, email: admin.email } });
});

// Get Doctors
app.get('/api/doctors', (req, res) => {
  const doctors = db.prepare('SELECT * FROM doctors').all();
  res.json(doctors);
});

// Get Available Slots
app.get('/api/available-slots', (req, res) => {
  const { date, doctorId } = req.query;
  if (!date || !doctorId) return res.status(400).json({ message: 'Date and Doctor ID required' });

  const appointments = db.prepare("SELECT timeSlot FROM appointments WHERE date = ? AND doctorId = ? AND status != 'cancelled'").all(date, doctorId);
  const bookedSlots = appointments.map((a) => a.timeSlot);

  // For this project, all slots are predefined, so we return the booked ones or we filter a predefined list
  const allTimeSlots = [
    "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
    "12:00 PM", "12:30 PM", "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM",
    "04:00 PM", "04:30 PM", "05:00 PM"
  ];

  const availableSlots = allTimeSlots.filter((slot) => !bookedSlots.includes(slot));
  res.json({ availableSlots, bookedSlots });
});

// Create Appointment
app.post('/api/appointments', async (req, res) => {
  const { patientName, patientEmail, patientPhone, doctorId, doctorName, date, timeSlot, treatmentType, problem } = req.body;

  // 1. Check if the slot is still available
  const existing = db.prepare("SELECT id FROM appointments WHERE date = ? AND doctorId = ? AND timeSlot = ? AND status != 'cancelled'").get(date, doctorId, timeSlot);
  if (existing) return res.status(409).json({ message: 'This slot is already booked' });

  // 2. Save appointment
  const id = 'A-' + Math.random().toString(36).substr(2, 6).toUpperCase();
  try {
    db.prepare(`
      INSERT INTO appointments (id, patientName, patientEmail, patientPhone, doctorId, doctorName, date, timeSlot, time, treatmentType, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, patientName, patientEmail, patientPhone, doctorId, doctorName, date, timeSlot, timeSlot.split(' ')[0], treatmentType, problem);

    const newAppointment = { id, patientName, patientEmail, patientPhone, doctorId, doctorName, date, timeSlot, treatmentType };

    // 3. Send Email
    try {
      await sendConfirmationEmail(newAppointment);
    } catch (err) {
      console.error('Email error:', err);
      // Don't fail the request if just the email fails, but maybe log it
    }

    res.status(201).json({ message: 'Appointment booked successfully', appointment: newAppointment });
  } catch (error) {
    console.error('DB error:', error);
    res.status(500).json({ message: 'Failed to create appointment' });
  }
});

// Patients
app.get('/api/admin/patients', verifyToken, (req, res) => {
  const patients = db.prepare('SELECT * FROM patients ORDER BY registeredDate DESC').all();
  res.json(patients);
});

app.get('/api/admin/patients/:id', verifyToken, (req, res) => {
  const { id } = req.params;
  const patient = db.prepare('SELECT * FROM patients WHERE id = ?').get(id);
  if (!patient) return res.status(404).json({ message: 'Patient not found' });
  res.json(patient);
});

app.patch('/api/admin/patients/:id', verifyToken, (req, res) => {
  const { id } = req.params;
  const { name, email, phone, age, gender, address, bloodGroup, status } = req.body;
  try {
    db.prepare(`
      UPDATE patients 
      SET name = ?, email = ?, phone = ?, age = ?, gender = ?, address = ?, bloodGroup = ?, status = ?
      WHERE id = ?
    `).run(name, email, phone, age, gender, address, bloodGroup, status, id);
    res.json({ message: 'Patient updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update patient' });
  }
});

app.delete('/api/admin/patients/:id', verifyToken, (req, res) => {
  const { id } = req.params;
  try {
    db.prepare('DELETE FROM patients WHERE id = ?').run(id);
    res.json({ message: 'Patient deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete patient' });
  }
});

// Appointments
app.get('/api/admin/appointments', verifyToken, (req, res) => {
  const appointments = db.prepare('SELECT * FROM appointments ORDER BY date ASC, time DESC').all();
  res.json(appointments);
});

// Update Appointment Status
app.patch('/api/admin/appointments/:id/status', verifyToken, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    db.prepare('UPDATE appointments SET status = ? WHERE id = ?').run(status, id);
    res.json({ message: 'Status updated' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update status' });
  }
});

// Patient Medical History
app.get('/api/admin/patients/:id/medical-history', verifyToken, (req, res) => {
  const { id } = req.params;
  const history = db.prepare('SELECT * FROM medical_history WHERE patientId = ? ORDER BY date DESC').all(id);
  res.json(history);
});

app.post('/api/admin/patients/:id/medical-history', verifyToken, (req, res) => {
  const { id } = req.params;
  const { condition, notes, date } = req.body;
  try {
    db.prepare('INSERT INTO medical_history (patientId, condition, notes, date) VALUES (?, ?, ?, ?)').run(id, condition, notes, date);
    res.json({ message: 'Medical history updated' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to add medical history' });
  }
});

// Automated Reminders Cron Job (Runs every hour)
cron.schedule('0 * * * *', async () => {
  console.log('--- cron.task: Checking for appointments to send reminders ---');
  try {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    // Verify if database connection is alive
    if (!db) {
       console.error('cron.error: Database connection not available');
       return;
    }

    const pendingReminders = db.prepare(`
      SELECT * FROM appointments 
      WHERE date = ? 
      AND reminderSent = 0 
      AND status != 'cancelled'
    `).all(tomorrowStr);

    console.log(`cron.status: Found ${pendingReminders.length} pending reminders for ${tomorrowStr}`);

    for (const apt of pendingReminders) {
      try {
        await sendReminderEmail(apt);
        db.prepare('UPDATE appointments SET reminderSent = 1 WHERE id = ?').run(apt.id);
        console.log(`cron.success: Reminder sent to ${apt.patientName} (${apt.id})`);
      } catch (err) {
        console.error(`cron.error: Detail failed for ${apt.patientName} (${apt.id}):`, err.message);
      }
    }
  } catch (error) {
    console.error('cron.fatal: SQL or Logic Error in reminder task:', error.message);
    if (error.code === 'SQLITE_ERROR') {
      console.error('cron.hint: Check if database columns (reminderSent, patientId) are missing. Attempting to restart server may trigger migrations.');
    }
  }
});

// Dashboard Stats
app.get('/api/admin/dashboard-stats', verifyToken, (req, res) => {
  try {
    const totalAppointments = db.prepare('SELECT COUNT(*) as count FROM appointments').get().count;
    const today = new Date().toISOString().split('T')[0];
    const todayAppointments = db.prepare('SELECT * FROM appointments WHERE date = ?').all(today);
    const totalPatients = db.prepare('SELECT COUNT(*) as count FROM patients').get().count;
    const recentPatients = db.prepare('SELECT * FROM patients ORDER BY registeredDate DESC LIMIT 5').all();
    const cancelledAppointments = db.prepare("SELECT COUNT(*) as count FROM appointments WHERE status = 'cancelled'").get().count;

    res.json({
      totalAppointments,
      todayAppointments,
      totalPatients,
      recentPatients,
      cancelledAppointments,
      todayDate: today
    });
  } catch (error) {
    console.error('Dashboard Stats Error:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard stats', error: error.message });
  }
});

// Public Appointment Tracking
app.get('/api/appointments/track/:id', (req, res) => {
  const { id } = req.params;
  const appointment = db.prepare(`
    SELECT a.*, d.name as doctorName 
    FROM appointments a
    JOIN doctors d ON a.doctorId = d.id
    WHERE a.id = ?
  `).get(id);

  if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
  
  // Return a subset of data for privacy
  res.json({
    id: appointment.id,
    patientName: appointment.patientName,
    doctorName: appointment.doctorName,
    date: appointment.date,
    timeSlot: appointment.timeSlot,
    status: appointment.status,
    treatmentType: appointment.treatmentType
  });
});

// Dental Charts
app.get('/api/patients/:id/dental-chart', (req, res) => {
  const { id } = req.params;
  const chart = db.prepare('SELECT * FROM dental_charts WHERE patientId = ?').all(id);
  res.json(chart);
});

app.post('/api/patients/:id/dental-chart', (req, res) => {
  const { id } = req.params;
  const { toothId, status, treatment, notes } = req.body;
  
  try {
    db.prepare(`
      INSERT INTO dental_charts (patientId, toothId, status, treatment, notes)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(patientId, toothId) DO UPDATE SET
        status = excluded.status,
        treatment = excluded.treatment,
        notes = excluded.notes,
        updatedAt = CURRENT_TIMESTAMP
    `).run(id, toothId, status, treatment, notes);
    
    res.json({ message: 'Dental chart updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Full Patient History (Unified Timeline)
app.get('/api/patients/:id/full-history', verifyToken, (req, res) => {
  const { id } = req.params;
  
  try {
    const medical = db.prepare('SELECT * FROM medical_history WHERE patientId = ? ORDER BY date DESC').all(id);
    const appointments = db.prepare('SELECT * FROM appointments WHERE patientId = ? ORDER BY date DESC').all(id);
    const chart = db.prepare('SELECT * FROM dental_charts WHERE patientId = ?').all(id);
    
    res.json({
      medicalHistory: medical,
      appointments: appointments,
      dentalChart: chart
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// All other GET requests not handled before will return the React app
app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api')) {
    res.sendFile(path.resolve(__dirname, '../dist/index.html'));
  } else {
    next();
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
