const express = require('express');
const publicRoutes = require('./publicRoutes');
const authRoutes = require('./authRoutes');
const patientRoutes = require('./patientRoutes');
const staffRoutes = require('./staffRoutes');
const pharmacistRoutes = require('./pharmacistRoutes');
const doctorPortalRoutes = require('./doctorPortalRoutes');
const notificationRoutes = require('./notificationRoutes');
const { pool } = require('../config/db');

const apiRouter = express.Router();

apiRouter.get('/health', (_req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'SmileCare API is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    env: process.env.NODE_ENV || 'production'
  });
});

apiRouter.get('/db-verify', async (_req, res) => {
  try {
    const [tables] = await pool.query('SHOW TABLES');
    const [doctorsCount] = await pool.query('SELECT COUNT(*) as count FROM doctors');
    const [appointmentsCount] = await pool.query('SELECT COUNT(*) as count FROM appointments');
    
    res.json({
      success: true,
      database: 'connected',
      tables: tables.map(t => Object.values(t)[0]),
      counts: {
        doctors: doctorsCount[0].count,
        appointments: appointmentsCount[0].count
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Database verification failed',
      error: error.message,
      code: error.code
    });
  }
});

// One-time prescription seed endpoint (safe - uses INSERT IGNORE)
apiRouter.post('/admin/seed-prescriptions', async (_req, res) => {
  try {
    const [patients] = await pool.query('SELECT id, name FROM patients LIMIT 5');
    const [doctors] = await pool.query('SELECT id, name FROM doctors LIMIT 2');

    if (patients.length === 0 || doctors.length === 0) {
      return res.json({ success: false, message: 'No patients or doctors found to seed prescriptions for.' });
    }

    const sampleMeds = [
      [{ name: 'Amoxicillin 500mg', dosage: '1 tablet 3x daily', duration: '5 days', quantity: 15, price: 8 }],
      [{ name: 'Ibuprofen 400mg', dosage: '1 tablet after meals', duration: '3 days', quantity: 9, price: 5 }, { name: 'Paracetamol 500mg', dosage: '1 tablet if needed', duration: '3 days', quantity: 9, price: 3 }],
      [{ name: 'Chlorhexidine Mouthwash', dosage: 'Rinse 30ml twice daily', duration: '7 days', quantity: 1, price: 85 }],
      [{ name: 'Metronidazole 400mg', dosage: '1 tablet 2x daily', duration: '5 days', quantity: 10, price: 6 }, { name: 'Vitamin C 500mg', dosage: '1 tablet daily', duration: '30 days', quantity: 30, price: 2 }],
      [{ name: 'Diclophenac Gel', dosage: 'Apply on affected area 3x daily', duration: '5 days', quantity: 1, price: 85 }],
    ];

    const statuses = ['Pending', 'Prepared', 'Dispensed', 'Pending', 'Dispensed'];
    const now = new Date();
    let seeded = 0;

    for (let idx = 0; idx < sampleMeds.length; idx++) {
      const meds = sampleMeds[idx];
      const patient = patients[idx % patients.length];
      const doctor = doctors[idx % doctors.length];
      const date = new Date(now);
      date.setDate(date.getDate() - idx * 3);
      const dateStr = date.toISOString().split('T')[0];
      const totalAmount = meds.reduce((sum, m) => sum + m.quantity * m.price, 0);

      await pool.query(
        `INSERT IGNORE INTO prescriptions 
         (id, patientId, patientName, doctorId, doctorName, date, medicines, totalAmount, status, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          `rx-seed-${idx + 1}`,
          patient.id, patient.name,
          doctor.id, doctor.name,
          dateStr,
          JSON.stringify(meds),
          totalAmount,
          statuses[idx],
          `Prescribed after dental procedure - ${meds.map(m => m.name).join(', ')}`,
        ]
      );
      seeded++;
    }

    return res.json({ success: true, message: `Seeded ${seeded} prescriptions successfully.` });
  } catch (error) {
    console.error('seed.error:', error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
});

apiRouter.use(publicRoutes);
apiRouter.use(authRoutes);
apiRouter.use('/admin', patientRoutes);
apiRouter.use('/staff', staffRoutes);
apiRouter.use('/pharmacist', pharmacistRoutes);
apiRouter.use('/doctor', doctorPortalRoutes);
apiRouter.use('/notifications', notificationRoutes);

apiRouter.use((req, res) => {
  res.status(404).json({ success: false, message: `API route not found: ${req.method} ${req.originalUrl}` });
});

module.exports = apiRouter;
