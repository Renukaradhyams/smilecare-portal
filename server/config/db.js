const mysql = require('mysql2/promise');
const { normalizeStatus } = require('../utils/status');
const { syncDemoAccounts } = require('./demoAccounts');

const toInt = (value, fallback) => {
  const parsed = parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
};

const requiredEnvVars = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
const missing = requiredEnvVars.filter((key) => !process.env[key]);
const hasRequiredDbConfig = missing.length === 0;

if (!hasRequiredDbConfig) {
  console.error(`db.error: Missing required DB environment variables: ${missing.join(', ')}`);
}

const dbConfigError = hasRequiredDbConfig
  ? null
  : new Error(`Missing required DB environment variables: ${missing.join(', ')}`);

const createUnavailablePool = () => ({
  query: async () => {
    throw dbConfigError;
  },
  getConnection: async () => {
    throw dbConfigError;
  },
});

const pool = hasRequiredDbConfig
  ? mysql.createPool({
      host: process.env.DB_HOST,
      port: toInt(process.env.DB_PORT, 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      waitForConnections: true,
      connectionLimit: toInt(process.env.DB_CONNECTION_LIMIT, 10),
      connectTimeout: 10000,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
      timezone: 'Z',
      dateStrings: ['DATE'],
    })
  : createUnavailablePool();

if (hasRequiredDbConfig) {
  pool.pool.on('connection', (connection) => connection.query("SET time_zone = '+00:00'"));
}

const ensureColumn = async (tableName, columnName, definition) => {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS count
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [tableName, columnName]
  );

  if (!rows[0]?.count) {
    await pool.query(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition}`);
    console.log(`db.migration: Added missing column ${tableName}.${columnName}`);
  }
};

const dropColumn = async (table, column) => {
  const [rows] = await pool.query(
    'SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?',
    [table, column]
  );
  if (rows.length) await pool.query(`ALTER TABLE ${table} DROP COLUMN ${column}`);
};

const runOnce = async (name, fn) => {
  const [rows] = await pool.query('SELECT 1 FROM schema_migrations WHERE name = ?', [name]);
  if (rows.length) return;
  await fn();
  await pool.query('INSERT IGNORE INTO schema_migrations (name) VALUES (?)', [name]);
  console.log(`db.migration: applied ${name}`);
};

// Starter rows only go into an empty table, so deleted records stay deleted.
const seedIfEmpty = async (table, sql) => {
  const [rows] = await pool.query(`SELECT 1 FROM ${table} LIMIT 1`);
  if (!rows.length) await pool.query(sql);
};

const initializeDatabase = async () => {
  if (!hasRequiredDbConfig) {
    throw dbConfigError;
  }

  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS admins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(190) UNIQUE NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS doctors (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        specialization VARCHAR(120) NOT NULL,
        qualification VARCHAR(190) NULL,
        experience VARCHAR(60) NULL,
        email VARCHAR(190) UNIQUE NULL,
        phone VARCHAR(30) NULL,
        image TEXT NULL,
        workingHoursStart VARCHAR(20) DEFAULT '04:30 PM',
        workingHoursEnd VARCHAR(20) DEFAULT '09:00 PM',
        slotDuration INT DEFAULT 30
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS appointments (
        id VARCHAR(50) PRIMARY KEY,
        patientId VARCHAR(50) NULL,
        patientName VARCHAR(120) NOT NULL,
        patientPhone VARCHAR(30) NULL,
        patientEmail VARCHAR(190) NULL,
        doctorId VARCHAR(50) NOT NULL,
        doctorName VARCHAR(120) NOT NULL,
        date VARCHAR(20) NOT NULL,
        time VARCHAR(20) NOT NULL,
        timeSlot VARCHAR(20) NOT NULL,
        treatmentType VARCHAR(190) NOT NULL,
        status VARCHAR(40) DEFAULT 'Scheduled',
        notes TEXT NULL,
        reminderSent TINYINT DEFAULT 0,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await ensureColumn('doctors', 'email', 'VARCHAR(190) UNIQUE NULL');
    await ensureColumn('doctors', 'phone', 'VARCHAR(30) NULL');

    await ensureColumn('appointments', 'patientName', "VARCHAR(120) NOT NULL DEFAULT ''");
    await ensureColumn('appointments', 'patientPhone', 'VARCHAR(30) NULL');
    await ensureColumn('appointments', 'patientEmail', 'VARCHAR(190) NULL');
    await ensureColumn('appointments', 'doctorId', "VARCHAR(50) NOT NULL DEFAULT ''");
    await ensureColumn('appointments', 'doctorName', "VARCHAR(120) NOT NULL DEFAULT ''");
    await ensureColumn('appointments', 'date', "VARCHAR(20) NOT NULL DEFAULT ''");
    await ensureColumn('appointments', 'time', "VARCHAR(20) NOT NULL DEFAULT ''");
    await ensureColumn('appointments', 'timeSlot', "VARCHAR(20) NOT NULL DEFAULT ''");
    await ensureColumn('appointments', 'treatmentType', "VARCHAR(190) NOT NULL DEFAULT ''");
    await ensureColumn('appointments', 'status', "VARCHAR(40) DEFAULT 'Scheduled'");
    await ensureColumn('appointments', 'notes', 'TEXT NULL');
    await ensureColumn('appointments', 'reminderSent', 'TINYINT DEFAULT 0');
    await ensureColumn('appointments', 'createdAt', 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS patients (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(190) NULL,
        phone VARCHAR(30) NULL,
        age INT NULL,
        gender VARCHAR(20) NULL,
        address TEXT NULL,
        status VARCHAR(20) DEFAULT 'Active',
        registeredDate DATE NULL,
        lastVisit DATE NULL,
        assignedDoctor VARCHAR(50) NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await ensureColumn('patients', 'email', 'VARCHAR(190) NULL');
    await ensureColumn('patients', 'phone', 'VARCHAR(30) NULL');
    await ensureColumn('patients', 'age', 'INT NULL');
    await ensureColumn('patients', 'gender', 'VARCHAR(20) NULL');
    await ensureColumn('patients', 'address', 'TEXT NULL');
    await ensureColumn('patients', 'status', "VARCHAR(20) DEFAULT 'Active'");
    await ensureColumn('patients', 'registeredDate', 'DATE NULL');
    await ensureColumn('patients', 'lastVisit', 'DATE NULL');
    await ensureColumn('patients', 'assignedDoctor', 'VARCHAR(50) NULL');
    await ensureColumn('patients', 'bloodGroup', 'VARCHAR(10) NULL');
    await ensureColumn('patients', 'isSentinel', 'TINYINT DEFAULT 0');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS receptionists (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(190) UNIQUE NULL,
        phone VARCHAR(30) NULL,
        avatar VARCHAR(10) DEFAULT '👩‍💼',
        role VARCHAR(50) DEFAULT 'Receptionist',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS dental_chart (
        patientId VARCHAR(50) NOT NULL,
        toothId VARCHAR(10) NOT NULL,
        status VARCHAR(50) DEFAULT 'normal',
        treatment TEXT NULL,
        notes TEXT NULL,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (patientId, toothId)
      )
    `);


    await pool.query(`
      CREATE TABLE IF NOT EXISTS pharmacists (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(190) UNIQUE NULL,
        avatar VARCHAR(10) DEFAULT '💊',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS medicines (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        type VARCHAR(50) DEFAULT 'Tablet',
        price DECIMAL(10, 2) DEFAULT 0.00,
        stock INT DEFAULT 0,
        expiry DATE NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS prescriptions (
        id VARCHAR(50) PRIMARY KEY,
        appointmentId VARCHAR(50) NULL,
        patientId VARCHAR(50) NOT NULL,
        doctorId VARCHAR(50) NOT NULL,
        date VARCHAR(20) NOT NULL,
        medicines JSON NOT NULL,
        totalAmount DECIMAL(10, 2) DEFAULT 0.00,
        notes TEXT NULL,
        status VARCHAR(40) DEFAULT 'Pending',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        type VARCHAR(20) DEFAULT 'info',
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        fromUser VARCHAR(120) DEFAULT 'System',
        toUser VARCHAR(50) DEFAULT 'all',
        targetRole VARCHAR(50) DEFAULT 'all',
        isRead TINYINT DEFAULT 0,
        priority VARCHAR(20) DEFAULT 'normal',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_toUser_role (toUser, targetRole),
        INDEX idx_createdAt (createdAt)
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS sequences (
        name VARCHAR(50) PRIMARY KEY,
        current_value INT DEFAULT 0
      )
    `);

    await pool.query(`
      INSERT IGNORE INTO sequences (name, current_value) 
      VALUES ('appointment_id', 1100)
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS medical_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        patientId VARCHAR(50) NOT NULL,
        condition_name VARCHAR(255) NOT NULL,
        notes TEXT NULL,
        date DATE NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_patientId (patientId)
      )
    `);

    await ensureColumn('prescriptions', 'totalAmount', 'DECIMAL(10, 2) DEFAULT 0.00');
    await ensureColumn('prescriptions', 'appointmentId', 'VARCHAR(50) NULL');
    await ensureColumn('prescriptions', 'patientName', 'VARCHAR(120) NULL');
    await ensureColumn('prescriptions', 'doctorName', 'VARCHAR(120) NULL');
    await ensureColumn('prescriptions', 'notes', 'TEXT NULL');

    // Notifications migration
    await ensureColumn('notifications', 'priority', "VARCHAR(20) DEFAULT 'normal'");
    await ensureColumn('notifications', 'isRead', "TINYINT DEFAULT 0");
    await ensureColumn('notifications', 'targetRole', "VARCHAR(50) DEFAULT 'all'");
    await ensureColumn('notifications', 'fromUser', "VARCHAR(120) DEFAULT 'System'");

    // Medical History migration
    await ensureColumn('medical_history', 'condition_name', "VARCHAR(255) NOT NULL");
    await ensureColumn('medical_history', 'date', "DATE NOT NULL");

    await ensureColumn('patients', 'emergencyContact', 'VARCHAR(30) NULL');
    await ensureColumn('appointments', 'patientId', 'VARCHAR(50) NULL');
    await ensureColumn('appointments', 'tokenNumber', 'INT NULL');
    await ensureColumn('appointments', 'checkedInAt', 'DATETIME NULL');
    await ensureColumn('appointments', 'calledAt', 'DATETIME(3) NULL');
    await ensureColumn('appointments', 'startedAt', 'DATETIME NULL');
    await ensureColumn('appointments', 'completedAt', 'DATETIME NULL');
    await ensureColumn('prescriptions', 'diagnosis', 'TEXT NULL');
    await ensureColumn('prescriptions', 'treatmentPlan', 'TEXT NULL');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_credentials (
        id INT AUTO_INCREMENT PRIMARY KEY,
        userId VARCHAR(50) NOT NULL,
        username VARCHAR(190) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_user_role (userId, role)
      )
    `);
    await ensureColumn('user_credentials', 'isDemo', 'TINYINT NOT NULL DEFAULT 0');
    await ensureColumn('user_credentials', 'tokenVersion', 'INT NOT NULL DEFAULT 1');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS invoices (
        id VARCHAR(50) PRIMARY KEY,
        patientId VARCHAR(50) NOT NULL,
        description VARCHAR(255) NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'Pending',
        paymentMethod VARCHAR(20) NULL,
        source VARCHAR(20) NOT NULL DEFAULT 'clinic',
        sourceId VARCHAR(50) NULL,
        createdBy VARCHAR(120) NULL,
        date DATE NOT NULL,
        paidAt DATETIME NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_source (source, sourceId),
        INDEX idx_invoice_patient (patientId),
        INDEX idx_invoice_date (date)
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS clinic_settings (
        name VARCHAR(50) PRIMARY KEY,
        value TEXT NULL
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS contact_messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(190) NULL,
        phone VARCHAR(30) NULL,
        subject VARCHAR(190) NULL,
        message TEXT NOT NULL,
        isHandled TINYINT NOT NULL DEFAULT 0,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS notification_reads (
        notificationId INT NOT NULL,
        userKey VARCHAR(80) NOT NULL,
        cleared TINYINT NOT NULL DEFAULT 0,
        PRIMARY KEY (notificationId, userKey)
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        name VARCHAR(100) PRIMARY KEY,
        appliedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await ensureColumn('invoices', 'refundReason', 'VARCHAR(255) NULL');
    await ensureColumn('invoices', 'refundedBy', 'VARCHAR(120) NULL');
    await ensureColumn('invoices', 'refundedAt', 'DATETIME NULL');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS closures (
        id INT AUTO_INCREMENT PRIMARY KEY,
        doctorId VARCHAR(50) NULL,
        fromDate DATE NOT NULL,
        toDate DATE NOT NULL,
        reason VARCHAR(120) NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_closure_dates (fromDate, toDate)
      )
    `);

    await ensureColumn('invoices', 'items', 'JSON NULL');
    await ensureColumn('invoices', 'discount', 'DECIMAL(10, 2) NOT NULL DEFAULT 0');
    await ensureColumn('invoices', 'paidAmount', 'DECIMAL(10, 2) NOT NULL DEFAULT 0');
    await ensureColumn('prescriptions', 'followUpDate', 'DATE NULL');
    await ensureColumn('prescriptions', 'followUpDone', 'TINYINT NOT NULL DEFAULT 0');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS payments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        invoiceId VARCHAR(50) NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        method VARCHAR(20) NOT NULL,
        receivedBy VARCHAR(120) NULL,
        date DATE NOT NULL,
        at DATETIME NOT NULL,
        INDEX idx_payment_date (date),
        INDEX idx_payment_invoice (invoiceId)
      )
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS services (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(120) NOT NULL UNIQUE,
        price DECIMAL(10, 2) NOT NULL
      )
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS vitals (
        appointmentId VARCHAR(50) PRIMARY KEY,
        patientId VARCHAR(50) NOT NULL,
        systolic SMALLINT NULL,
        diastolic SMALLINT NULL,
        pulse SMALLINT NULL,
        temperature DECIMAL(4, 1) NULL,
        spo2 SMALLINT NULL,
        sugar SMALLINT NULL,
        weight DECIMAL(5, 1) NULL,
        height DECIMAL(5, 1) NULL,
        recordedBy VARCHAR(120) NULL,
        date DATE NOT NULL,
        INDEX idx_vitals_patient (patientId)
      )
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS patient_files (
        id INT AUTO_INCREMENT PRIMARY KEY,
        patientId VARCHAR(50) NOT NULL,
        title VARCHAR(120) NOT NULL,
        category VARCHAR(30) NOT NULL,
        mime VARCHAR(40) NOT NULL,
        size INT NOT NULL,
        data MEDIUMBLOB NOT NULL,
        uploadedBy VARCHAR(120) NULL,
        date DATE NOT NULL,
        INDEX idx_file_patient (patientId)
      )
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS activity_log (
        id INT AUTO_INCREMENT PRIMARY KEY,
        userName VARCHAR(120) NOT NULL,
        role VARCHAR(20) NOT NULL,
        action VARCHAR(190) NOT NULL,
        target VARCHAR(60) NULL,
        at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_activity_at (at)
      )
    `);

    await runOnce('2027-01-payments', async () => {
      // Bills paid before payments had their own list
      const paidOn = 'COALESCE(DATE(paidAt + INTERVAL 330 MINUTE), date)';
      await pool.query(`INSERT INTO payments (invoiceId, amount, method, receivedBy, date, at)
        SELECT id, amount, COALESCE(paymentMethod, 'Cash'), createdBy, ${paidOn}, COALESCE(paidAt, createdAt) FROM invoices WHERE status IN ('Paid', 'Refunded')`);
      await pool.query(`INSERT INTO payments (invoiceId, amount, method, receivedBy, date, at)
        SELECT id, -amount, COALESCE(paymentMethod, 'Cash'), refundedBy, COALESCE(DATE(refundedAt + INTERVAL 330 MINUTE), date), COALESCE(refundedAt, createdAt) FROM invoices WHERE status = 'Refunded'`);
      await pool.query("UPDATE invoices SET paidAmount = amount WHERE status IN ('Paid', 'Refunded')");
    });

    await pool.query("INSERT IGNORE INTO sequences (name, current_value) VALUES ('invoice_id', 1000)");

    await runOnce('2027-01-reset-credentials', async () => {
      // Every old login used a password published in the source code, and a readable copy
      // was stored next to it. Remove all of them, and the columns that held them.
      await pool.query('DELETE FROM user_credentials');
      await dropColumn('user_credentials', 'displayPassword');
      for (const table of ['admins', 'doctors', 'receptionists', 'pharmacists']) await dropColumn(table, 'password');
    });

    await runOnce('2027-01-status-spelling', async () => {
      const [rows] = await pool.query('SELECT DISTINCT status FROM appointments');
      for (const { status } of rows) {
        const fixed = normalizeStatus(status) || 'Scheduled';
        if (fixed !== status) await pool.query('UPDATE appointments SET status = ? WHERE BINARY status = BINARY ?', [fixed, status]);
      }
    });

    await runOnce('2027-01-rename-product', async () => {
      await pool.query("UPDATE admins SET name = 'Hospital Admin' WHERE name IN ('Gouravi Admin', 'GowraVi Admin')");
      await pool.query("DELETE FROM clinic_settings WHERE name = 'clinicName' AND value LIKE '%Facio-Dental%'");
    });

    await seedIfEmpty('admins', "INSERT INTO admins (name, email) VALUES ('Hospital Admin', NULL)");
    await seedIfEmpty('doctors', `
      INSERT INTO doctors (id, name, specialization, qualification, experience, workingHoursStart, workingHoursEnd, slotDuration) VALUES
      ('anita', 'Dr. Anita Sharma', 'General Dentistry', 'BDS, MDS', '8 years', '04:30 PM', '09:00 PM', 30),
      ('rajesh', 'Dr. Rajesh Kumar', 'Orthodontics', 'BDS, MDS (Ortho)', '10 years', '04:30 PM', '09:00 PM', 30)`);
    await seedIfEmpty('receptionists', "INSERT INTO receptionists (id, name, role) VALUES ('s1', 'Front Desk', 'Receptionist')");
    await seedIfEmpty('pharmacists', "INSERT INTO pharmacists (id, name) VALUES ('ph1', 'Pharmacy Desk')");
    await seedIfEmpty('medicines', `
      INSERT INTO medicines (id, name, type, price, stock, expiry) VALUES
      ('m1', 'Paracetamol 500mg', 'Tablet', 25.00, 500, '2027-06-15'),
      ('m2', 'Ibuprofen 400mg', 'Tablet', 35.00, 320, '2027-08-20'),
      ('m3', 'Amoxicillin 500mg', 'Capsule', 60.00, 200, '2027-03-10'),
      ('m4', 'Azithromycin 250mg', 'Tablet', 80.00, 150, '2027-05-25'),
      ('m5', 'Dolo 650', 'Tablet', 30.00, 600, '2027-09-12'),
      ('m6', 'Crocin', 'Tablet', 20.00, 450, '2027-07-18'),
      ('m7', 'Augmentin 625mg', 'Tablet', 120.00, 180, '2027-04-30'),
      ('m8', 'Cetrizine 10mg', 'Tablet', 15.00, 400, '2027-11-05'),
      ('m9', 'Pantoprazole 40mg', 'Tablet', 45.00, 280, '2027-06-22'),
      ('m10', 'Vitamin D3 60K IU', 'Capsule', 90.00, 350, '2027-12-01'),
      ('m11', 'Calcium Tablets', 'Tablet', 55.00, 250, '2027-10-15'),
      ('m12', 'Dental Pain Relief Gel', 'Gel', 150.00, 100, '2027-08-08'),
      ('m13', 'Antibiotic Cream', 'Cream', 110.00, 130, '2027-07-20'),
      ('m14', 'Metronidazole 400mg', 'Tablet', 40.00, 220, '2027-05-14'),
      ('m15', 'Clindamycin 300mg', 'Capsule', 95.00, 160, '2027-09-28')`);

    await syncDemoAccounts(pool);

    console.log('db.status: Required tables are ready (admins, doctors, appointments, patients, receptionists, pharmacists, medicines, prescriptions, user_credentials)');
  } catch (error) {
    console.error('db.error: Failed to initialize tables:', error.message, '| code:', error.code, '| errno:', error.errno);
    throw error;
  }
};

const testDatabaseConnection = async () => {
  if (!hasRequiredDbConfig) {
    throw dbConfigError;
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.query('SELECT 1 AS db_ok');
    console.log('db.status: MySQL connection established');
  } catch (error) {
    console.error('db.error: Failed to connect to MySQL:', error.message, '| code:', error.code, '| errno:', error.errno);
    throw error;
  } finally {
    if (connection) connection.release();
  }
};

module.exports = { pool, initializeDatabase, testDatabaseConnection, hasRequiredDbConfig, dbConfigError };
