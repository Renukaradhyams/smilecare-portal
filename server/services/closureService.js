const { pool } = require('../config/db');
const { getSettings } = require('./settingsService');

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Why nobody can be booked with this doctor on this date, or null when it is open.
const closedReason = async (doctorId, date) => {
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  const { closedDays } = await getSettings();
  if (closedDays.split(',').includes(String(weekday))) return `We are closed on ${DAYS[weekday]}s`;
  const [rows] = await pool.query(
    'SELECT doctorId, reason FROM closures WHERE fromDate <= ? AND toDate >= ? AND (doctorId IS NULL OR doctorId = ?) ORDER BY doctorId IS NULL DESC LIMIT 1',
    [date, date, doctorId]
  );
  if (!rows.length) return null;
  if (rows[0].doctorId) return 'The doctor is on leave that day';
  return `We are closed that day${rows[0].reason ? ` (${rows[0].reason})` : ''}`;
};

module.exports = { closedReason };
