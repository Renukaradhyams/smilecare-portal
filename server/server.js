const express = require('express');
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
const cors = require('cors');
const dotenv = require('dotenv');
dotenv.config();

const patientRoutes = require('./routes/patientRoutes');
const authRoutes = require('./routes/authRoutes');
const publicRoutes = require('./routes/publicRoutes');
const { initializeDatabase, testDatabaseConnection, pool } = require('./config/db');

const resolveSpaAssets = () => {
  const spaIndexCandidates = [
    path.resolve(__dirname, '../dist/index.html'),
    path.resolve(process.cwd(), 'dist/index.html'),
    path.resolve(process.cwd(), 'public_html/index.html'),
    path.resolve(process.cwd(), 'public_html/dist/index.html'),
    path.resolve(__dirname, '../public_html/index.html'),
    path.resolve(__dirname, '../../public_html/index.html'),
  ];

  const dedupedCandidates = [...new Set(spaIndexCandidates)];
  const spaIndexPath = dedupedCandidates.find((candidate) => fs.existsSync(candidate));
  return {
    spaIndexCandidates: dedupedCandidates,
    spaIndexPath,
    spaStaticDir: spaIndexPath ? path.dirname(spaIndexPath) : null,
  };
};

let { spaIndexCandidates: SPA_INDEX_CANDIDATES, spaIndexPath: SPA_INDEX_PATH, spaStaticDir: SPA_STATIC_DIR } = resolveSpaAssets();

if (!SPA_INDEX_PATH && process.env.AUTO_BUILD_FRONTEND !== '0') {
  try {
    console.warn('spa.warn: dist/index.html not found. Attempting to build frontend automatically...');
    execSync('npm run build', { cwd: path.resolve(__dirname, '..'), stdio: 'inherit' });
    ({ spaIndexCandidates: SPA_INDEX_CANDIDATES, spaIndexPath: SPA_INDEX_PATH, spaStaticDir: SPA_STATIC_DIR } = resolveSpaAssets());
  } catch (error) {
    console.error('spa.error: automatic frontend build failed:', error.message);
  }
}

const app = express();
const PORT = parseInt(process.env.PORT || '5000', 10);

app.use(cors());
app.use(express.json());

// Serve static files from the Vite build directory
if (SPA_STATIC_DIR) {
  app.use(express.static(SPA_STATIC_DIR));
}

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

// All other GET requests not handled before will return the React app
app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api')) {
    if (!SPA_INDEX_PATH) {
      return res.status(503).send(`Frontend build not found. Attempted: ${SPA_INDEX_CANDIDATES.join(', ')}`);
    }

    return res.sendFile(SPA_INDEX_PATH);
  }

  return next();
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
