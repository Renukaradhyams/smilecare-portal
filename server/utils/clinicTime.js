// All "today" logic uses the clinic's own time zone, not the server's.
const TZ = process.env.CLINIC_TIMEZONE || 'Asia/Kolkata';

const parts = (date) => {
  const out = {};
  new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(date).forEach((p) => { out[p.type] = p.value; });
  return out;
};

const today = (date = new Date()) => {
  const p = parts(date);
  return `${p.year}-${p.month}-${p.day}`;
};

const nowMinutes = (date = new Date()) => {
  const p = parts(date);
  return Number(p.hour) * 60 + Number(p.minute);
};

const addDays = (dateStr, days) => {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))
  && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
  && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;

module.exports = { today, nowMinutes, addDays, isDate };
