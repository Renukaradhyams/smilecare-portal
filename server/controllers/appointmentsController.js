const db = require('../db');
const { sendConfirmationEmail, sendClinicNotificationEmail } = require('../mailer');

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

  const existing = db
    .prepare("SELECT id FROM appointments WHERE date = ? AND doctorId = ? AND timeSlot = ? AND LOWER(status) != 'cancelled'")
    .get(date, doctorId, timeSlot);

  if (existing) {
    return res.status(409).json({ message: 'This slot is already booked' });
  }

  const id = `A-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

  try {
    db.prepare(`
      INSERT INTO appointments (id, patientName, patientEmail, patientPhone, doctorId, doctorName, date, timeSlot, time, treatmentType, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      patientName,
      patientEmail || null,
      patientPhone || null,
      doctorId,
      doctorName || '',
      date,
      timeSlot,
      timeSlot.split(' ')[0],
      treatmentType,
      problem || null
    );

    const appointment = { id, patientName, patientEmail, patientPhone, doctorId, doctorName, date, timeSlot, treatmentType };

    try {
      await sendConfirmationEmail(appointment);
    } catch (error) {
      console.error('appointments.warn: failed to send confirmation email:', error.message);
    }

    try {
      await sendClinicNotificationEmail(appointment);
    } catch (error) {
      console.error('appointments.warn: failed to send clinic notification:', error.message);
    }

    return res.status(201).json({ message: 'Appointment booked successfully', appointment });
  } catch (error) {
    console.error('appointments.error: failed to create appointment:', error.message);
    return res.status(500).json({
      message: 'Failed to create appointment',
    });
  }
};

const trackAppointment = (req, res) => {
  const { id } = req.params;

  try {
    const appointment = db.prepare(`
      SELECT a.*, d.name as doctorName
      FROM appointments a
      JOIN doctors d ON a.doctorId = d.id
      WHERE a.id = ?
    `).get(id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    return res.json({
      id: appointment.id,
      patientName: appointment.patientName,
      doctorName: appointment.doctorName,
      date: appointment.date,
      timeSlot: appointment.timeSlot,
      status: appointment.status,
      treatmentType: appointment.treatmentType,
    });
  } catch (error) {
    console.error('appointments.error: failed to track appointment:', error.message);
    return res.status(500).json({ message: 'Failed to track appointment' });
  }
};

module.exports = {
  createAppointment,
  trackAppointment,
};
