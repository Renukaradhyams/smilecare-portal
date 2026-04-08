const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');

require('dotenv').config();

const { testDatabaseConnection, initializeDatabase } = require('./server/config/db');
const apiRouter = require('./server/routes');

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

app.use('/api', apiRouter);

if (fs.existsSync(indexPath)) {
  app.use(express.static(distPath));

  app.get(/^\/(?!api).*/, (_req, res) => {
    res.sendFile(indexPath);
  });
} else {
  app.get('/', (_req, res) => {
    res.status(503).json({
      success: false,
      message: 'Frontend build not found. Run "npm run build" before starting production server.',
      expectedPath: indexPath,
    });
  });
}

app.use((err, _req, res, _next) => {
  console.error('server.error:', err);
  res.status(500).json({ success: false, message: 'Internal Server Error' });
});

const startServer = async () => {
  try {
    await testDatabaseConnection();
    await initializeDatabase();

    app.listen(PORT, () => {
      console.log(`server.status: running on port ${PORT}`);
    });
  } catch (error) {
    console.error('server.fatal: startup failed:', error.message);
    process.exit(1);
  }
};

startServer();
