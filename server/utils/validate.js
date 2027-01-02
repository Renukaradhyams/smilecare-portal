const { HttpError, clean, phoneKey } = require('./http');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Empty is allowed unless required; anything typed must be real.
const email = (value, { required = false } = {}) => {
  const v = clean(value);
  if (!v && !required) return null;
  if (!v || !EMAIL.test(v)) throw new HttpError(400, 'Enter a valid email address');
  return v;
};

const phone = (value, { required = false } = {}) => {
  const v = clean(value, 30);
  if (!v && !required) return null;
  if (!v || !/^[\d\s+()-]+$/.test(v) || phoneKey(v).length !== 10) throw new HttpError(400, 'Enter a valid 10-digit phone number');
  return v;
};

const age = (value) => {
  if (value === undefined || value === null || value === '') return null;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0 || n > 120) throw new HttpError(400, 'Enter the age in years, from 0 to 120');
  return n;
};

module.exports = { email, phone, age };
