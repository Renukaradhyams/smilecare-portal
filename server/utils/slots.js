const { today, nowMinutes } = require('./clinicTime');

// Accepts "04:30 PM" or "16:30"; returns minutes after midnight, or null.
const toMinutes = (value) => {
  const m = /^\s*(\d{1,2}):(\d{2})\s*(AM|PM)?\s*$/i.exec(String(value || ''));
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2]);
  const ap = m[3] && m[3].toUpperCase();
  if (min > 59 || h > 23 || (ap && (h < 1 || h > 12))) return null;
  if (ap === 'PM' && h !== 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  return h * 60 + min;
};

const toLabel = (minutes) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const h12 = h % 12 || 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

const slotsForDoctor = (doctor) => {
  const start = toMinutes(doctor.workingHoursStart) ?? 16 * 60 + 30;
  const end = toMinutes(doctor.workingHoursEnd) ?? 21 * 60;
  const step = Number(doctor.slotDuration) >= 5 ? Number(doctor.slotDuration) : 30;
  const out = [];
  for (let t = start; t + step <= end; t += step) out.push(`${toLabel(t)} - ${toLabel(t + step)}`);
  return out;
};

const slotStart = (slot) => toMinutes(String(slot || '').split(' - ')[0]);

// Start and end minutes of "04:30 PM - 05:00 PM"
const slotRange = (slot) => {
  const [from, to] = String(slot || '').split(' - ').map(toMinutes);
  return from === null || from === undefined ? null : [from, to ?? from + 30];
};
const overlaps = (a, b) => {
  const x = slotRange(a);
  const y = slotRange(b);
  return Boolean(x && y && x[0] < y[1] && y[0] < x[1]);
};

const isPast = (date, slot) => {
  const t = today();
  if (date !== t) return date < t;
  const start = slotStart(slot);
  return start !== null && start <= nowMinutes();
};

const bySlot = (a, b) => (a.date || '').localeCompare(b.date || '')
  || (slotStart(a.timeSlot) ?? 0) - (slotStart(b.timeSlot) ?? 0);

module.exports = { toMinutes, overlaps, slotsForDoctor, slotStart, isPast, bySlot };
