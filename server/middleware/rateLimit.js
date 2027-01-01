// Small in-memory limiter: enough for one server process.
const rateLimit = ({ windowMs, max, message, key = (req) => req.ip, countOnly = () => true }) => {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of hits) if (v.reset <= now) hits.delete(k);
  }, windowMs).unref();

  return (req, res, next) => {
    const k = key(req);
    const now = Date.now();
    let entry = hits.get(k);
    if (!entry || entry.reset <= now) { entry = { count: 0, reset: now + windowMs }; hits.set(k, entry); }
    if (entry.count >= max) {
      res.set('Retry-After', String(Math.ceil((entry.reset - now) / 1000)));
      return res.status(429).json({ success: false, message });
    }
    entry.count += 1;
    res.on('finish', () => { if (!countOnly(res)) entry.count = Math.max(0, entry.count - 1); });
    return next();
  };
};

module.exports = { rateLimit };
