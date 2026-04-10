const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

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
        email VARCHAR(190) UNIQUE NULL,
        password VARCHAR(255) NULL,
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
    await ensureColumn('doctors', 'password', 'VARCHAR(255) NULL');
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
      INSERT IGNORE INTO doctors (id, name, specialization, qualification, experience, workingHoursStart, workingHoursEnd, slotDuration)
      VALUES
      ('anita', 'Dr. Anita Sharma', 'General Dentistry', 'BDS, MDS', '8 years', '04:30 PM', '09:00 PM', 30),
      ('rajesh', 'Dr. Rajesh Kumar', 'Orthodontics', 'BDS, MDS (Ortho)', '10 years', '04:30 PM', '09:00 PM', 30)
    `);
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
        password VARCHAR(255) NULL,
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

    await ensureColumn('receptionists', 'password', 'VARCHAR(255) NULL');

    const defaultPasswordHash = bcrypt.hashSync('password123', 10);
    const defaultAdminPasswordHash = bcrypt.hashSync('admin123', 10);

    await pool.query(
      `INSERT IGNORE INTO admins (name, email, password) VALUES (?, ?, ?)`,
      ['Gouravi Admin', 'admin@smilecare.in', defaultAdminPasswordHash]
    );

    await pool.query(`
      CREATE TABLE IF NOT EXISTS pharmacists (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(190) UNIQUE NULL,
        password VARCHAR(255) NOT NULL,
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

    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_credentials (
        id INT AUTO_INCREMENT PRIMARY KEY,
        userId VARCHAR(50) NOT NULL,
        username VARCHAR(190) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        displayPassword VARCHAR(255) NULL,
        role VARCHAR(50) NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_user_role (userId, role)
      )
    `);

    const defaultHash = bcrypt.hashSync('password123', 10);

    // Seed dummy users if they don't exist
    await pool.query(`
      INSERT IGNORE INTO pharmacists (id, name, email, password)
      VALUES ('ph1', 'Ravi Shankar', 'ravi@smilecare.in', ?)
    `, [defaultHash]);

    await pool.query(`
      INSERT IGNORE INTO receptionists (id, name, email, avatar, role)
      VALUES ('s1', 'Meera Kulkarni', 'meera@staff.smilecare.in', '👩‍💼', 'Receptionist')
    `);

    // Aggressive Migration Logic: Ensure EVERY person in EVERY table has a credential
    try {
      console.log('db.migration: Synchronizing all user credentials...');

      const defaultHash = bcrypt.hashSync('password123', 10);

      // Sync Admins
      await pool.query(`
        INSERT INTO user_credentials (userId, username, password, displayPassword, role)
        SELECT CAST(id AS CHAR), email, password, 'admin123', 'admin' FROM admins
        ON DUPLICATE KEY UPDATE username = VALUES(username), password = VALUES(password)
      `);

      // Sync Doctors (fallback to id@smilecare.in if email missing)
      await pool.query(`
        INSERT INTO user_credentials (userId, username, password, displayPassword, role)
        SELECT id, COALESCE(email, CONCAT(id, '@smilecare.in')), COALESCE(password, ?), 'password123', 'doctor' FROM doctors
        ON DUPLICATE KEY UPDATE username = VALUES(username), password = VALUES(password)
      `, [defaultHash]);

      // Sync Receptionists
      await pool.query(`
        INSERT INTO user_credentials (userId, username, password, displayPassword, role)
        SELECT id, COALESCE(email, CONCAT(id, '@staff.smilecare.in')), COALESCE(password, ?), 'password123', 'staff' FROM receptionists
        ON DUPLICATE KEY UPDATE username = VALUES(username), password = VALUES(password)
      `, [defaultHash]);

      // Sync Pharmacists
      await pool.query(`
        INSERT INTO user_credentials (userId, username, password, displayPassword, role)
        SELECT id, COALESCE(email, CONCAT(id, '@pharmacy.smilecare.in')), COALESCE(password, ?), 'password123', 'pharmacist' FROM pharmacists
        ON DUPLICATE KEY UPDATE username = VALUES(username), password = VALUES(password)
      `, [defaultHash]);

      // DIRECT SEEDING FOR MEERA (RECEPTIONIST) to ensure it's always there
      await pool.query(`
        INSERT INTO user_credentials (userId, username, password, displayPassword, role)
        VALUES ('s1', 'meera@staff.smilecare.in', ?, 'password123', 'staff')
        ON DUPLICATE KEY UPDATE username = VALUES(username), password = VALUES(password)
      `, [defaultHash]);

      console.log('db.migration: Credentials synchronization complete.');
    } catch (migrationError) {
      console.error('db.error: Migration of user_credentials failed:', migrationError.message);
    }
    
    await pool.query(`
      INSERT IGNORE INTO medicines (id, name, type, price, stock, expiry)
      VALUES 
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
      ('m15', 'Clindamycin 300mg', 'Capsule', 95.00, 160, '2027-09-28')
    `);

    // Removed dummy data seeding for real-world usage.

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
