const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const dotenv = require('dotenv');
dotenv.config();

const patientRoutes = require('./routes/patientRoutes');
const authRoutes = require('./routes/authRoutes');
const publicRoutes = require('./routes/publicRoutes');
const { initializeDatabase, testDatabaseConnection, pool } = require('./config/db');

const APP_ROOT = path.resolve();
const FRONTEND_PATH = process.env.FRONTEND_DIST_DIR
  ? path.resolve(process.env.FRONTEND_DIST_DIR)
  : path.join(APP_ROOT, 'dist');

const FRONTEND_DIST_CANDIDATES = [...new Set([
  FRONTEND_PATH,
  path.join(__dirname, '../dist'),
  path.join(__dirname, 'dist'),
])];

const FRONTEND_DIST_DIR = FRONTEND_DIST_CANDIDATES.find((dirPath) =>
  fs.existsSync(path.join(dirPath, 'index.html'))
);
const FRONTEND_INDEX_PATH = FRONTEND_DIST_DIR ? path.join(FRONTEND_DIST_DIR, 'index.html') : null;
console.log('Checking frontend path:', FRONTEND_PATH);
console.log('Frontend exists:', fs.existsSync(FRONTEND_PATH));
console.log('Frontend candidates:', FRONTEND_DIST_CANDIDATES.join(', '));

const app = express();
const PORT = parseInt(process.env.PORT || '5000', 10);

app.use(cors());
app.use(express.json());

app.get('/api', (req, res) => {
  res.json({ message: 'SmileCare API (MySQL) is running', version: '1.0.0' });
});

app.get('/api/test-db', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT NOW() AS currentTime');
    res.json({ success: true, message: 'Database connection successful', dbTime: rows[0].currentTime });
  } catch (error) {
    console.error('api.error: /api/test-db failed:', error.message);
    res.status(500).json({ success: false, message: 'Database connection failed' });
  }
});

app.get('/test-db', (_req, res) => res.redirect('/api/test-db'));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'OK', message: 'Backend running' });
});


app.get('/api/db-status', async (_req, res) => {
  try {
    const [[dbInfo]] = await pool.query('SELECT DATABASE() AS currentDatabase, USER() AS currentUser');
    const [tables] = await pool.query('SHOW TABLES');

    res.json({
      success: true,
      dbInfo,
      tableCount: tables.length,
      tables,
    });
  } catch (error) {
    console.error('api.error: /api/db-status failed:', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch DB status', error: error.message });
  }
});

app.use('/api', publicRoutes);
app.use('/api', authRoutes);
app.use('/api', patientRoutes);

app.use('/api/*', (_req, res) => {
  res.status(404).json({ success: false, message: 'API route not found' });
});

app.use((err, _req, res, _next) => {
  console.error('server.error:', err.message);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

if (FRONTEND_DIST_DIR) {
  app.use(express.static(FRONTEND_DIST_DIR));
} else {
  console.error('Frontend build missing. Please run npm run build and upload dist folder');
  console.error(`spa.error: Frontend index.html not found in: ${FRONTEND_DIST_CANDIDATES.join(', ')}`);
}

app.get(/^(?!\/api).*/, (req, res) => {
  if (!FRONTEND_INDEX_PATH) {
    if (req.accepts('json')) {
      return res.status(503).json({
        error: 'Frontend build not found',
        message: 'Frontend build missing. Please run npm run build and upload dist folder.',
        expected: FRONTEND_DIST_CANDIDATES,
      });
    }
    return res.status(503).send('Frontend build missing. Run npm run build and upload dist folder');
  }
  return res.sendFile(FRONTEND_INDEX_PATH);
});

const startServer = async () => {
  try {
    await testDatabaseConnection();
    await initializeDatabase();
    app.listen(PORT, () => {
      console.log(`server.status: API server running on port ${PORT}`);
      console.log(`runtime.mode: mysql | db=${process.env.DB_NAME} | host=${process.env.DB_HOST}:${process.env.DB_PORT || '3306'}`);
    });
  } catch (error) {
    console.error('server.fatal: Startup failed due to database error');
    process.exit(1);
  }
};

startServer();
