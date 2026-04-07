const { pool } = require('../config/db');
const { sendConfirmationEmail, sendClinicNotificationEmail } = require('../mailer');

const ALL_TIME_SLOTS = [
  '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
  '04:00 PM', '04:30 PM', '05:00 PM',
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

const getAvailableSlots = async (req, res) => {
  const { date, doctorId } = req.query;
  if (!date || !doctorId) {
    return res.status(400).json({ message: 'Date and Doctor ID required' });
  }

  try {
    const [rows] = await pool.query(
      "SELECT timeSlot FROM appointments WHERE date = ? AND doctorId = ? AND LOWER(status) != 'cancelled'",
      [date, doctorId]
    );

    const bookedSlots = rows.map((row) => row.timeSlot);
    const availableSlots = ALL_TIME_SLOTS.filter((slot) => !bookedSlots.includes(slot));

    return res.json({ availableSlots, bookedSlots });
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

    const id = `A-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

    await pool.query(
      `INSERT INTO appointments (
        id, patientName, patientEmail, patientPhone, doctorId, doctorName,
        date, time, timeSlot, treatmentType, status, notes, reminderSent
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Scheduled', ?, 0)`,
      [
        id,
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
