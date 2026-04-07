import express from 'express';
import path from 'path';
import fs from 'fs';
import cors from 'cors';
import dotenv from 'dotenv';
import { createRequire } from 'module';

dotenv.config();

const require = createRequire(import.meta.url);
const doctorsRoutes = require('./server/routes/doctors');
const appointmentsRoutes = require('./server/routes/appointments');
const authRoutes = require('./server/routes/authRoutes');
const patientRoutes = require('./server/routes/patientRoutes');
const { initializeDatabase, testDatabaseConnection, pool } = require('./server/config/db');

const detectFrontendBuild = () => {
  const appRoot = process.cwd();
  const rootPackagePath = path.join(appRoot, 'package.json');
  const fallbackBuildFolder = 'dist';

  if (!fs.existsSync(rootPackagePath)) {
    return fallbackBuildFolder;
  }

  try {
    const rootPackage = JSON.parse(fs.readFileSync(rootPackagePath, 'utf-8'));
    const buildScript = rootPackage?.scripts?.build ?? '';

    if (buildScript.includes('vite')) {
      return 'dist';
    }

    if (buildScript.includes('react-scripts')) {
      return 'build';
    }
  } catch (error) {
    console.error('build.detect.warn: Failed to parse package.json:', error.message);
  }

  if (fs.existsSync(path.join(appRoot, 'dist', 'index.html'))) {
    return 'dist';
  }

  if (fs.existsSync(path.join(appRoot, 'build', 'index.html'))) {
    return 'build';
  }

  return fallbackBuildFolder;
};

const app = express();
const PORT = Number.parseInt(process.env.PORT ?? '5000', 10);

const appRoot = process.cwd();
const detectedBuildFolder = detectFrontendBuild();
const frontendPath = path.join(appRoot, detectedBuildFolder);
const frontendIndexPath = path.join(frontendPath, 'index.html');
const frontendIndexExists = fs.existsSync(frontendIndexPath);

console.log('App root:', appRoot);
console.log('Frontend path:', frontendPath);
console.log('Index exists:', fs.existsSync(path.join(frontendPath, 'index.html')));

app.use(cors());
app.use(express.json());

// API routes first
app.get('/api/health', (_req, res) => {
  res.json({ status: 'OK', message: 'Backend running' });
});

app.get('/api', (_req, res) => {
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

app.use('/api', doctorsRoutes);
app.use('/api', appointmentsRoutes);
app.use('/api', authRoutes);
app.use('/api', patientRoutes);

app.use('/api/*', (_req, res) => {
  res.status(404).json({ success: false, message: 'API route not found' });
});

if (frontendIndexExists) {
  app.use(express.static(frontendPath));

  app.get('*', (_req, res) => {
    res.sendFile(frontendIndexPath);
  });
} else {
  app.use('*', (_req, res) => {
    res.status(503).json({
      error: 'Frontend build missing at expected path',
      expectedPath: frontendPath,
    });
  });
}

app.use((err, _req, res, _next) => {
  console.error('server.error:', err.message);
  res.status(500).json({ success: false, message: 'Internal server error' });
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
