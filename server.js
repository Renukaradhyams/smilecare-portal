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
const PORT = Number.parseInt(process.env.PORT || '3000', 10);
const distPath = path.join(__dirname, 'dist');
const indexPath = path.join(distPath, 'index.html');

if (process.env.TRUST_PROXY === '1') {
  app.set('trust proxy', 1);
}

const corsOrigin = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim())
  : '*';

app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'smilecare-server' });
});

app.use('/api', apiRouter);

if (fs.existsSync(indexPath)) {
  app.use(express.static(distPath));

  app.get(/^\/(?!api).*/, (_req, res) => {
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
  console.error('server.error:', err);
  res.status(500).json({ success: false, message: 'Internal Server Error' });
});

const startServer = async () => {
  if (!hasRequiredDbConfig) {
    console.error('db.warn:', dbConfigError.message);
    console.error('db.warn: server will still start, but API endpoints requiring DB will fail until env is fixed.');
  } else {
    try {
      await testDatabaseConnection();
      await initializeDatabase();
    } catch (error) {
      console.error('db.warn: startup DB initialization failed:', error.message);
      console.error('db.warn: server will still start to avoid Hostinger 503 while DB settings are corrected.');
    }
  }

  app.listen(PORT, () => {
    console.log(`server.status: running on port ${PORT}`);
    startScheduler();
  });
};

startServer();

process.on('unhandledRejection', (reason) => {
  console.error('process.unhandledRejection:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('process.uncaughtException:', error);
});
