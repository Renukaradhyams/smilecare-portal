const express = require('express');
const doctorsRoutes = require('./doctors');
const appointmentsRoutes = require('./appointments');
const authRoutes = require('./authRoutes');
const patientRoutes = require('./patientRoutes');

const apiRouter = express.Router();

apiRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok', message: 'SmileCare API is running' });
});

apiRouter.use(doctorsRoutes);
apiRouter.use(appointmentsRoutes);
apiRouter.use(authRoutes);
apiRouter.use('/admin', patientRoutes);

apiRouter.use((req, res) => {
  res.status(404).json({ success: false, message: `API route not found: ${req.method} ${req.originalUrl}` });
});

module.exports = apiRouter;
