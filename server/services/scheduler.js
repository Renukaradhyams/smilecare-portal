const cron = require('node-cron');
const { pool } = require('../config/db');
const { sendOneHourReminderEmail } = require('../mailer');
const { getSettings } = require('./settingsService');
const { today, nowMinutes } = require('../utils/clinicTime');
const { slotStart } = require('../utils/slots');

// Emails patients whose visit starts within the next hour (plus the 15 minutes between checks).
const checkAndSendReminders = async () => {
  try {
    if ((await getSettings()).emailReminders !== '1' || !process.env.SMTP_USER || !process.env.SMTP_PASS) return;
    const [rows] = await pool.query(
      "SELECT * FROM appointments WHERE date = ? AND status = 'Scheduled' AND reminderSent = 0 AND patientEmail IS NOT NULL", [today()]
    );
    for (const appt of rows) {
      const start = slotStart(appt.timeSlot);
      const minutes = start === null ? -1 : start - nowMinutes();
      if (minutes > 0 && minutes <= 75 && await sendOneHourReminderEmail(appt)) {
        await pool.query('UPDATE appointments SET reminderSent = 1 WHERE id = ?', [appt.id]);
      }
    }
  } catch (error) {
    console.error('scheduler.error: reminder check failed:', error.message);
  }
};

// Run every 15 minutes
const startScheduler = () => {
  console.log('scheduler.status: Appointment notification service started (15m interval)');
  
  // Initial check on startup
  checkAndSendReminders();
  
  // Scheduled checks
  cron.schedule('*/15 * * * *', () => {
    checkAndSendReminders();
  });
};

module.exports = { startScheduler };
