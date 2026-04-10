const { pool } = require('../config/db');
const { sendConfirmationEmail, sendClinicNotificationEmail } = require('../mailer');

const ALL_TIME_SLOTS = [
  "04:30 PM - 05:00 PM",
  "05:00 PM - 05:30 PM",
  "05:30 PM - 06:00 PM",
  "06:00 PM - 06:30 PM",
  "06:30 PM - 07:00 PM",
  "07:00 PM - 07:30 PM",
  "07:30 PM - 08:00 PM",
  "08:00 PM - 08:30 PM",
  "08:30 PM - 09:00 PM",
];

const getDoctors = async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM doctors ORDER BY name ASC');
    return res.json(rows);
  } catch (error) {
    console.error('public.error: failed to fetch doctors:', error.message);
    return res.status(500).json({ message: 'Failed to fetch doctors' });
  }
};

const maskName = (name) => {
  if (!name) return 'Patient';
  const parts = name.split(' ');
  return parts
    .map((part) => {
      if (part.length <= 2) return part;
      return `${part[0]}${'*'.repeat(part.length - 2)}${part[part.length - 1]}`;
    })
    .join(' ');
};

const getAvailableSlots = async (req, res) => {
  const { date, doctorId } = req.query;
  if (!date || !doctorId) {
    return res.status(400).json({ message: 'Date and Doctor ID required' });
  }

  try {
    const [rows] = await pool.query(
      "SELECT timeSlot, patientName FROM appointments WHERE date = ? AND doctorId = ? AND LOWER(status) != 'cancelled'",
      [date, doctorId]
    );

    const bookedMap = new Map();
    rows.forEach((row) => {
      bookedMap.set(row.timeSlot, row.patientName);
    });

    const slots = ALL_TIME_SLOTS.map((time) => {
      const patientName = bookedMap.get(time);
      return {
        time,
        isAvailable: !patientName,
        bookedBy: patientName ? maskName(patientName) : null,
      };
    });

    return res.json({ slots });
  } catch (error) {
    console.error('public.error: failed to fetch slots:', error.message);
    return res.status(500).json({ message: 'Failed to fetch available slots' });
  }
};


const trackAppointment = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await pool.query(
      `SELECT id, patientName, doctorName, date, timeSlot, status, treatmentType
       FROM appointments
       WHERE id = ?
       LIMIT 1`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    return res.json(rows[0]);
  } catch (error) {
    console.error('public.error: failed to track appointment:', error.message);
    return res.status(500).json({ message: 'Failed to track appointment' });
  }
};

const createAppointment = async (req, res) => {
  const {
    patientName,
    patientEmail,
    patientPhone,
    doctorId,
    doctorName,
    date,
    timeSlot,
    treatmentType,
    problem,
  } = req.body;

  if (!patientName || !doctorId || !date || !timeSlot || !treatmentType) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    const [existing] = await pool.query(
      "SELECT id FROM appointments WHERE date = ? AND doctorId = ? AND timeSlot = ? AND LOWER(status) != 'cancelled' LIMIT 1",
      [date, doctorId, timeSlot]
    );

    if (existing.length > 0) {
      return res.status(409).json({ message: 'This slot is already booked' });
    }

    // Persistence logic: Ensure patient is in the patients table
    let patientId = req.body.patientId;
    
    if (!patientId) {
      const [existingPatient] = await pool.query("SELECT id FROM patients WHERE phone = ? OR email = ? LIMIT 1", [patientPhone, patientEmail]);
      
      if (existingPatient && existingPatient.length > 0) {
        patientId = existingPatient[0].id;
        await pool.query(
          "UPDATE patients SET name = ?, lastVisit = CURDATE() WHERE id = ?",
          [patientName, patientId]
        );
      } else {
        const [[{ maxId }]] = await pool.query("SELECT MAX(CAST(SUBSTRING(id, 3) AS UNSIGNED)) as maxId FROM patients WHERE id LIKE 'GC%'");
        const nextNum = (maxId || 0) + 1;
        patientId = `GC${nextNum.toString().padStart(2, '0')}`;
        await pool.query(
          `INSERT INTO patients (id, name, email, phone, registeredDate, status) 
           VALUES (?, ?, ?, ?, CURDATE(), 'Active')`,
          [patientId, patientName, patientEmail, patientPhone]
        );
      }
    } else {
      // If patientId is provided, just update their last visit and name
      await pool.query(
        "UPDATE patients SET name = ?, lastVisit = CURDATE() WHERE id = ?",
        [patientName, patientId]
      );
    }


    const id = `A-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

    await pool.query(
      `INSERT INTO appointments (
        id, patientId, patientName, patientEmail, patientPhone, doctorId, doctorName,
        date, time, timeSlot, treatmentType, status, notes, reminderSent
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Scheduled', ?, 0)`,
      [
        id,
        patientId,
        patientName,
        patientEmail || null,
        patientPhone || null,
        doctorId,
        doctorName || '',
        date,
        timeSlot.split(' ')[0],
        timeSlot,
        treatmentType,
        problem || null,
      ]
    );

    const appointment = {
      id,
      patientName,
      patientEmail,
      patientPhone,
      doctorId,
      doctorName,
      date,
      timeSlot,
      treatmentType,
    };

    try {
      await sendConfirmationEmail(appointment);
    } catch (error) {
      console.error('public.warn: failed to send confirmation email:', error.message);
    }

    try {
      await sendClinicNotificationEmail(appointment);
    } catch (error) {
      console.error('public.warn: failed to send clinic notification:', error.message);
    }

    return res.status(201).json({
      message: 'Appointment booked successfully',
      appointment,
    });
  } catch (error) {
    console.error('public.error: failed to create appointment:', error.message, '| code:', error.code);
    return res.status(500).json({
      message: 'Failed to create appointment',
      errorCode: error.code || 'UNKNOWN_DB_ERROR',
    });
  }
};

module.exports = { getDoctors, getAvailableSlots, trackAppointment, createAppointment };
