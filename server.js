const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');

require('dotenv').config();

const {
  testDatabaseConnection,
  initializeDatabase,
  hasRequiredDbConfig,
  dbConfigError,
} = require('./server/config/db');
const apiRouter = require('./server/routes');
const { startScheduler } = require('./server/services/scheduler');

const app = express();
const PORT = process.env.PORT || 3000;
const distPath = path.join(__dirname, 'dist');
const indexPath = path.join(distPath, 'index.html');

// Force Trust Proxy for Hostinger/LiteSpeed compatibility
app.set('trust proxy', 1);

app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  });
  next();
});

// The site and its API share one address, so other sites get no access unless CORS_ORIGIN lists them.
const corsOrigin = (process.env.CORS_ORIGIN || '').split(',').map((o) => o.trim()).filter((o) => o && o !== '*');
app.use(cors({ origin: corsOrigin.length ? corsOrigin : false }));
app.use('/api', (_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Request Logger Middleware
app.use((req, res, next) => {
  if (req.url !== '/health') {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  }
  next();
});

let dbStatus = 'initializing';
// Nothing is answered until the database is connected and updated.
app.use('/api', (_req, res, next) => (dbStatus === 'connected'
  ? next()
  : res.status(503).set('Retry-After', '10').json({ success: false, message: 'The system is starting. Please try again in a minute.' })));
app.use('/api', apiRouter);

app.get('/health', (_req, res) => {
  res.json({ 
    status: 'ok', 
    service: 'aradhya-hospital-server',
    db: dbStatus
  });
});

if (fs.existsSync(indexPath)) {
  app.use(express.static(distPath));

  // Express v5: regex routes removed; named wildcard excludes /api paths
  app.get('/*path', (req, res) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ success: false, message: 'API route not found' });
    }
    res.sendFile(indexPath);
  });
} else {
  app.get('/', (_req, res) => {
    res.status(200).json({
      success: true,
      message: 'Backend is running. Frontend build not found yet; run "npm run build" and restart.',
      expectedPath: indexPath,
    });
  });
}

app.use((err, _req, res, _next) => {
  if (err.status === 400 || err.status === 413) return res.status(err.status).json({ success: false, message: 'The request could not be read' });
  console.error('server.error:', err);
  return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
});

// Structural Logic: Start listening IMMEDIATELY to satisfy Hostinger proxy
app.listen(PORT, () => {
  console.log(`server.status: active and listening on port ${PORT}`);
  console.log(`server.env: ${process.env.NODE_ENV || 'production'}`);
  
  // Background Initialization
  const initializeInBackground = async () => {
    if (!hasRequiredDbConfig) {
      console.error('db.warn:', dbConfigError.message);
      dbStatus = 'config_missing';
      return;
    }
    // Keep trying, so a database that is down at start does not need a manual restart.
    for (let wait = 2; ; wait = Math.min(wait * 2, 60)) {
      try {
        console.log('db.status: connecting to MySQL in background...');
        await testDatabaseConnection();
        await initializeDatabase();
        dbStatus = 'connected';
        console.log('db.status: initialization complete.');
        startScheduler();
        return;
      } catch (error) {
        dbStatus = 'failed';
        console.error(`db.error: startup failed, trying again in ${wait}s:`, error.message);
        await new Promise((resolve) => { setTimeout(resolve, wait * 1000); });
      }
    }
  };
  initializeInBackground();
});

process.on('unhandledRejection', (reason) => {
  console.error('process.unhandledRejection:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('process.uncaughtException:', error);
});
