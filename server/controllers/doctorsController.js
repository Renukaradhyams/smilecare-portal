const db = require('../db');

const ALL_TIME_SLOTS = [
  '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
  '04:00 PM', '04:30 PM', '05:00 PM',
];

const getDoctors = (_req, res) => {
  try {
    const doctors = db.prepare('SELECT * FROM doctors ORDER BY name ASC').all();
    return res.json(doctors);
  } catch (error) {
    console.error('doctors.error: failed to fetch doctors:', error.message);
    return res.status(500).json({ message: 'Failed to fetch doctors' });
  }
};

const getAvailableSlots = (req, res) => {
  const { date, doctorId } = req.query;
  if (!date || !doctorId) {
    return res.status(400).json({ message: 'Date and Doctor ID required' });
  }

  try {
    const appointments = db
      .prepare("SELECT timeSlot FROM appointments WHERE date = ? AND doctorId = ? AND LOWER(status) != 'cancelled'")
      .all(date, doctorId);

    const bookedSlots = appointments.map((appointment) => appointment.timeSlot);
    const availableSlots = ALL_TIME_SLOTS.filter((slot) => !bookedSlots.includes(slot));

    return res.json({ availableSlots, bookedSlots });
  } catch (error) {
    console.error('doctors.error: failed to fetch slots:', error.message);
    return res.status(500).json({ message: 'Failed to fetch available slots' });
  }
};

module.exports = {
  getDoctors,
  getAvailableSlots,
};
