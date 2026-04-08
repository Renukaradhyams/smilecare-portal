const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

const toInt = (value, fallback) => {
  const parsed = parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
};

const requiredEnvVars = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
const missing = requiredEnvVars.filter((key) => !process.env[key]);
const hasRequiredDbConfig = missing.length === 0;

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
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
    })
  : createUnavailablePool();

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

const initializeDatabase = async () => {
  if (!hasRequiredDbConfig) {
    throw dbConfigError;
  }

  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS admins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(190) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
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
        image TEXT NULL,
        workingHoursStart VARCHAR(20) NULL,
        workingHoursEnd VARCHAR(20) NULL,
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
      INSERT IGNORE INTO doctors (id, name, specialization, qualification, experience, workingHoursStart, workingHoursEnd, slotDuration)
      VALUES
      ('anita', 'Dr. Anita Sharma', 'General Dentistry', 'BDS, MDS', '8 years', '09:00 AM', '05:00 PM', 30),
      ('rajesh', 'Dr. Rajesh Kumar', 'Orthodontics', 'BDS, MDS (Ortho)', '10 years', '09:00 AM', '05:00 PM', 30)
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS patients (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(190) NULL,
        phone VARCHAR(30) NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    const defaultAdminPasswordHash = bcrypt.hashSync('admin123', 10);

    await pool.query(
      `INSERT IGNORE INTO admins (name, email, password) VALUES (?, ?, ?)`,
      ['Gouravi Admin', 'admin@smilecare.in', defaultAdminPasswordHash]
    );

    await pool.query(`
      INSERT INTO patients (name, email, phone)
      SELECT * FROM (
        SELECT 'Rahul Mehta' AS name, 'rahul@example.com' AS email, '+91 9876511111' AS phone
        UNION ALL SELECT 'Sneha Patel', 'sneha@example.com', '+91 9876522222'
      ) AS seed
      WHERE NOT EXISTS (SELECT 1 FROM patients LIMIT 1)
    `);

    await pool.query(`
      INSERT INTO appointments (id, patientName, patientPhone, patientEmail, doctorId, doctorName, date, time, timeSlot, treatmentType, status, notes, reminderSent)
      SELECT * FROM (
        SELECT
          'A-DEMO001' AS id,
          'Rahul Mehta' AS patientName,
          '+91 9876511111' AS patientPhone,
          'rahul@example.com' AS patientEmail,
          'anita' AS doctorId,
          'Dr. Anita Sharma' AS doctorName,
          DATE_FORMAT(CURDATE() + INTERVAL 1 DAY, '%Y-%m-%d') AS date,
          '10:00' AS time,
          '10:00 AM' AS timeSlot,
          'General Checkup' AS treatmentType,
          'Scheduled' AS status,
          'Demo seed appointment' AS notes,
          0 AS reminderSent
      ) AS seed_appt
      WHERE EXISTS (SELECT 1 FROM doctors WHERE id = 'anita')
        AND NOT EXISTS (SELECT 1 FROM appointments WHERE id = 'A-DEMO001')
    `);

    console.log('db.status: Required tables are ready (admins, doctors, appointments, patients)');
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
