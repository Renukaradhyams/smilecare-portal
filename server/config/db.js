const mysql = require('mysql2/promise');

const toInt = (value, fallback) => {
  const parsed = parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
};

const requiredEnvVars = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
const missing = requiredEnvVars.filter((key) => !process.env[key]);

if (missing.length > 0) {
  throw new Error(`Missing required DB environment variables: ${missing.join(', ')}`);
}

const pool = mysql.createPool({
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
});

const initializeDatabase = async () => {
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

    console.log('db.status: Required tables are ready (admins, doctors, appointments, patients)');
  } catch (error) {
    console.error('db.error: Failed to initialize tables:', error.message, '| code:', error.code, '| errno:', error.errno);
    throw error;
  }
};

const testDatabaseConnection = async () => {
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

module.exports = { pool, initializeDatabase, testDatabaseConnection };
