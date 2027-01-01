// One spelling for every appointment status, whatever the client sends.
const STATUSES = ['Scheduled', 'Waiting', 'In Progress', 'Completed', 'Cancelled', 'No Show'];
const ALIASES = { canceled: 'Cancelled', 'in treatment': 'In Progress', confirmed: 'Scheduled', rescheduled: 'Scheduled' };

const normalizeStatus = (value) => {
  const key = String(value || '').trim().toLowerCase();
  return STATUSES.find((s) => s.toLowerCase() === key) || ALIASES[key] || null;
};

module.exports = { STATUSES, normalizeStatus };
