class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

// Wraps a handler so thrown HttpErrors become clean answers and nothing internal leaks.
const handle = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (error) {
    if (error instanceof HttpError) {
      return res.status(error.status).json({ success: false, message: error.message });
    }
    console.error(`[ERROR] ${req.method} ${req.path}:`, error.message);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
};

const clean = (value, max = 190) => {
  if (value === undefined || value === null) return null;
  const s = String(value).trim().slice(0, max);
  return s || null;
};

const phoneKey = (value) => String(value || '').replace(/\D/g, '').slice(-10);

module.exports = { HttpError, handle, clean, phoneKey };
