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

const APP_ROOT = process.cwd();
const FRONTEND_PATH = path.join(APP_ROOT, 'dist');
const FRONTEND_INDEX_PATH = path.join(FRONTEND_PATH, 'index.html');
const frontendIndexExists = () => fs.existsSync(FRONTEND_INDEX_PATH);

console.log('App root:', APP_ROOT);
console.log('Frontend path:', FRONTEND_PATH);
console.log('Index exists:', frontendIndexExists());

const app = express();
const PORT = process.env.PORT || 5000;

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

if (!frontendIndexExists()) {
  console.error('Frontend build missing. Please run npm run build and upload dist folder');
  console.error(`spa.error: Frontend index.html not found at: ${FRONTEND_INDEX_PATH}`);
}
app.use(express.static(FRONTEND_PATH));

app.get(/^(?!\/api).*/, (req, res) => {
  if (!frontendIndexExists()) {
    return res.status(503).send('Frontend missing at /nodejs/dist');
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
