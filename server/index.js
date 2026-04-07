const express = require('express');
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const db = require('./db');
const { sendReminderEmail } = require('./mailer');
const doctorsRoutes = require('./routes/doctors');
const appointmentsRoutes = require('./routes/appointments');
const cron = require('node-cron');

dotenv.config();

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
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'smilecare_secret_admin_key';

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is required in production');
}

if (process.env.TRUST_PROXY === '1') {
  app.set('trust proxy', 1);
}

const corsOrigin = process.env.CORS_ORIGIN || '*';
app.use(cors({ origin: corsOrigin === '*' ? '*' : corsOrigin.split(',').map((origin) => origin.trim()) }));
app.use(bodyParser.json());

// Serve static files from detected frontend directories (if available at startup)
for (const staticDir of getStaticDirCandidates()) {
  app.use(express.static(staticDir));
  app.use('/assets', express.static(path.resolve(staticDir, 'assets')));
}

app.get('/api', (req, res) => {
  res.json({ message: 'SmileCare API is running', version: '1.0.0' });
});
app.get('/api/test-db', (req, res) => {
  try {
    const row = db.prepare('SELECT 1 AS db_ok').get();
    res.json({ success: true, message: 'Database connection successful', db: row.db_ok });
  } catch (error) {
    console.error('api.error: /api/test-db failed:', error.message);
    res.status(500).json({ success: false, message: 'Database connection failed' });
  }
});

app.get('/test-db', (req, res) => {
  return res.redirect('/api/test-db');
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'OK', message: 'Backend is running' });
});

app.use('/api', doctorsRoutes);
app.use('/api', appointmentsRoutes);

// Middleware to verify Admin JWT
const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ message: 'Access Denied' });

  try {
    const verified = jwt.verify(token.split(' ')[1], JWT_SECRET);
    req.admin = verified;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid Token' });
  }
};

// Admin Login
app.post('/api/admin/login', (req, res) => {
  const { email, password } = req.body;
  const admin = db.prepare('SELECT * FROM admins WHERE email = ?').get(email);

  if (!admin) return res.status(400).json({ message: 'Admin not found' });

  const validPassword = bcrypt.compareSync(password, admin.password);
  if (!validPassword) return res.status(400).json({ message: 'Invalid Password' });

  const token = jwt.sign({ id: admin.id, email: admin.email }, JWT_SECRET, { expiresIn: '1d' });
  res.json({ token, admin: { id: admin.id, name: admin.name, email: admin.email } });
});

// Patients
app.get('/api/admin/patients', verifyToken, (req, res) => {
  const patients = db.prepare('SELECT * FROM patients ORDER BY registeredDate DESC').all();
  res.json(patients);
});

app.get('/api/admin/patients/:id', verifyToken, (req, res) => {
  const { id } = req.params;
  const patient = db.prepare('SELECT * FROM patients WHERE id = ?').get(id);
  if (!patient) return res.status(404).json({ message: 'Patient not found' });
  res.json(patient);
});

app.patch('/api/admin/patients/:id', verifyToken, (req, res) => {
  const { id } = req.params;
  const { name, email, phone, age, gender, address, bloodGroup, status } = req.body;
  try {
    db.prepare(`
      UPDATE patients 
      SET name = ?, email = ?, phone = ?, age = ?, gender = ?, address = ?, bloodGroup = ?, status = ?
      WHERE id = ?
    `).run(name, email, phone, age, gender, address, bloodGroup, status, id);
    res.json({ message: 'Patient updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update patient' });
  }
});

app.delete('/api/admin/patients/:id', verifyToken, (req, res) => {
  const { id } = req.params;
  try {
    db.prepare('DELETE FROM patients WHERE id = ?').run(id);
    res.json({ message: 'Patient deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete patient' });
  }
});

// Appointments
app.get('/api/admin/appointments', verifyToken, (req, res) => {
  const appointments = db.prepare('SELECT * FROM appointments ORDER BY date ASC, time DESC').all();
  res.json(appointments);
});

// Update Appointment Status
app.patch('/api/admin/appointments/:id/status', verifyToken, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    db.prepare('UPDATE appointments SET status = ? WHERE id = ?').run(status, id);
    res.json({ message: 'Status updated' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update status' });
  }
});

// Patient Medical History
app.get('/api/admin/patients/:id/medical-history', verifyToken, (req, res) => {
  const { id } = req.params;
  const history = db.prepare('SELECT * FROM medical_history WHERE patientId = ? ORDER BY date DESC').all(id);
  res.json(history);
});

app.post('/api/admin/patients/:id/medical-history', verifyToken, (req, res) => {
  const { id } = req.params;
  const { condition, notes, date } = req.body;
  try {
    db.prepare('INSERT INTO medical_history (patientId, condition, notes, date) VALUES (?, ?, ?, ?)').run(id, condition, notes, date);
    res.json({ message: 'Medical history updated' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to add medical history' });
  }
});

// Automated Reminders Cron Job (Runs every hour)
cron.schedule('0 * * * *', async () => {
  console.log('--- cron.task: Checking for appointments to send reminders ---');
  try {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    // Verify if database connection is alive
    if (!db) {
       console.error('cron.error: Database connection not available');
       return;
    }

    const pendingReminders = db.prepare(`
      SELECT * FROM appointments 
      WHERE date = ? 
      AND reminderSent = 0 
      AND status != 'cancelled'
    `).all(tomorrowStr);

    console.log(`cron.status: Found ${pendingReminders.length} pending reminders for ${tomorrowStr}`);

    for (const apt of pendingReminders) {
      try {
        await sendReminderEmail(apt);
        db.prepare('UPDATE appointments SET reminderSent = 1 WHERE id = ?').run(apt.id);
        console.log(`cron.success: Reminder sent to ${apt.patientName} (${apt.id})`);
      } catch (err) {
        console.error(`cron.error: Detail failed for ${apt.patientName} (${apt.id}):`, err.message);
      }
    }
  } catch (error) {
    console.error('cron.fatal: SQL or Logic Error in reminder task:', error.message);
    if (error.code === 'SQLITE_ERROR') {
      console.error('cron.hint: Check if database columns (reminderSent, patientId) are missing. Attempting to restart server may trigger migrations.');
    }
  }
});

// Dashboard Stats
app.get('/api/admin/dashboard-stats', verifyToken, (req, res) => {
  try {
    const totalAppointments = db.prepare('SELECT COUNT(*) as count FROM appointments').get().count;
    const today = new Date().toISOString().split('T')[0];
    const todayAppointments = db.prepare('SELECT * FROM appointments WHERE date = ?').all(today);
    const totalPatients = db.prepare('SELECT COUNT(*) as count FROM patients').get().count;
    const recentPatients = db.prepare('SELECT * FROM patients ORDER BY registeredDate DESC LIMIT 5').all();
    const cancelledAppointments = db.prepare("SELECT COUNT(*) as count FROM appointments WHERE status = 'cancelled'").get().count;

    res.json({
      totalAppointments,
      todayAppointments,
      totalPatients,
      recentPatients,
      cancelledAppointments,
      todayDate: today
    });
  } catch (error) {
    console.error('Dashboard Stats Error:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard stats', error: error.message });
  }
});

// Dental Charts
app.get('/api/patients/:id/dental-chart', (req, res) => {
  const { id } = req.params;
  const chart = db.prepare('SELECT * FROM dental_charts WHERE patientId = ?').all(id);
  res.json(chart);
});

app.post('/api/patients/:id/dental-chart', (req, res) => {
  const { id } = req.params;
  const { toothId, status, treatment, notes } = req.body;
  
  try {
    db.prepare(`
      INSERT INTO dental_charts (patientId, toothId, status, treatment, notes)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(patientId, toothId) DO UPDATE SET
        status = excluded.status,
        treatment = excluded.treatment,
        notes = excluded.notes,
        updatedAt = CURRENT_TIMESTAMP
    `).run(id, toothId, status, treatment, notes);
    
    res.json({ message: 'Dental chart updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Full Patient History (Unified Timeline)
app.get('/api/patients/:id/full-history', verifyToken, (req, res) => {
  const { id } = req.params;
  
  try {
    const medical = db.prepare('SELECT * FROM medical_history WHERE patientId = ? ORDER BY date DESC').all(id);
    const appointments = db.prepare('SELECT * FROM appointments WHERE patientId = ? ORDER BY date DESC').all(id);
    const chart = db.prepare('SELECT * FROM dental_charts WHERE patientId = ?').all(id);
    
    res.json({
      medicalHistory: medical,
      appointments: appointments,
      dentalChart: chart
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found' });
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

app.listen(PORT, () => {
  console.log('Server started on port', PORT);
});
