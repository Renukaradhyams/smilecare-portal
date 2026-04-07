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

const buildRootSearchList = () => {
  const rootsToSearch = [];

  let currentDir = process.cwd();
  for (let i = 0; i < 8; i += 1) {
    rootsToSearch.push(currentDir);
    const parent = path.dirname(currentDir);
    if (parent === currentDir) break;
    currentDir = parent;
  }

  currentDir = __dirname;
  for (let i = 0; i < 8; i += 1) {
    rootsToSearch.push(currentDir);
    const parent = path.dirname(currentDir);
    if (parent === currentDir) break;
    currentDir = parent;
  }

  return [...new Set(rootsToSearch)];
};

const collectIndexCandidates = (rootDir) => {
  const directCandidates = [
    path.resolve(rootDir, 'dist/index.html'),
    path.resolve(rootDir, 'dist/index.htm'),
    path.resolve(rootDir, 'build/index.html'),
    path.resolve(rootDir, 'index.html'),
    path.resolve(rootDir, 'index.htm'),
    path.resolve(rootDir, 'public_html/index.html'),
    path.resolve(rootDir, 'public_html/index.htm'),
    path.resolve(rootDir, 'public_html/dist/index.html'),
    path.resolve(rootDir, 'public_html/build/index.html'),
  ];

  const scanCandidates = [];
  try {
    const topEntries = fs.readdirSync(rootDir, { withFileTypes: true });
    for (const entry of topEntries) {
      if (!entry.isDirectory()) continue;
      const dirName = entry.name.toLowerCase();
      if (!['dist', 'build', 'public_html', 'public', 'www', 'htdocs', 'domains', 'nodejs'].includes(dirName)) continue;

      const subDir = path.join(rootDir, entry.name);
      scanCandidates.push(
        path.join(subDir, 'index.html'),
        path.join(subDir, 'index.htm'),
        path.join(subDir, 'dist/index.html'),
        path.join(subDir, 'build/index.html')
      );
    }
  } catch {
    // Ignore directories we cannot read.
  }

  return [...directCandidates, ...scanCandidates];
};

const isSourceViteIndex = (indexPath) => {
  try {
    const indexContent = fs.readFileSync(indexPath, 'utf8');
    return /<script[^>]+type=["']module["'][^>]+src=["']\/src\/main\.(tsx?|jsx?)["']/i.test(indexContent);
  } catch {
    return false;
  }
};

const resolveSpaAssets = () => {
  const roots = buildRootSearchList();
  const spaIndexCandidates = roots.flatMap((rootDir) => collectIndexCandidates(rootDir));
  const dedupedCandidates = [...new Set(spaIndexCandidates)];
  const existingCandidates = dedupedCandidates.filter((candidate) => fs.existsSync(candidate));
  const builtSpaCandidate = existingCandidates.find((candidate) => !isSourceViteIndex(candidate));
  const spaIndexPath = builtSpaCandidate || existingCandidates[0];

  return {
    spaIndexCandidates: dedupedCandidates,
    spaIndexPath,
    spaStaticDir: spaIndexPath ? path.dirname(spaIndexPath) : null,
  };
};

let { spaIndexCandidates: SPA_INDEX_CANDIDATES, spaIndexPath: SPA_INDEX_PATH, spaStaticDir: SPA_STATIC_DIR } = resolveSpaAssets();

const refreshSpaAssets = () => {
  ({ spaIndexCandidates: SPA_INDEX_CANDIDATES, spaIndexPath: SPA_INDEX_PATH, spaStaticDir: SPA_STATIC_DIR } = resolveSpaAssets());
};

const getStaticDirCandidates = () => {
  if (!SPA_STATIC_DIR) return [];

  const candidates = [
    SPA_STATIC_DIR,
    path.resolve(SPA_STATIC_DIR, 'dist'),
    path.resolve(SPA_STATIC_DIR, '../dist'),
  ];

  return [...new Set(candidates)].filter((dirPath) => fs.existsSync(dirPath));
};


if (!SPA_INDEX_PATH && process.env.AUTO_BUILD_FRONTEND === '1') {
  try {
    console.warn('spa.warn: index.html not found. Attempting to build frontend automatically...');
    execSync('npm run build', { cwd: path.resolve(__dirname, '..'), stdio: 'inherit' });
    refreshSpaAssets();
  } catch (error) {
    console.error('spa.error: automatic frontend build failed:', error.message);
  }
}

const app = express();
const PORT = parseInt(process.env.PORT || '5000', 10);

app.use(cors());
app.use(express.json());

// Serve static files from detected frontend directories (if available at startup)
for (const staticDir of getStaticDirCandidates()) {
  app.use(express.static(staticDir));
  app.use('/assets', express.static(path.resolve(staticDir, 'assets')));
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
    if (path.extname(req.path)) {
      return next();
    }

    if (!SPA_INDEX_PATH) {
      refreshSpaAssets();
    }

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
