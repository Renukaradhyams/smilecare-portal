const bcrypt = require('bcryptjs');

// One demo login per role. The password is never in the code: set DEMO_PASSWORD on the server.
// Without DEMO_PASSWORD the demo logins are removed, which is how to turn them off for a real clinic.
const DEMO_USERNAMES = {
  admin: 'admin@demo.smilecare',
  doctor: 'doctor@demo.smilecare',
  staff: 'reception@demo.smilecare',
  pharmacist: 'pharmacy@demo.smilecare',
  patient: 'patient@demo.smilecare',
};

const PEOPLE = { admin: 'admins', doctor: 'doctors', staff: 'receptionists', pharmacist: 'pharmacists' };
const DEMO_PATIENT_ID = 'GC-DEMO';

const demoPassword = () => {
  const value = process.env.DEMO_PASSWORD || '';
  return value.length >= 8 ? value : null;
};

const syncDemoAccounts = async (pool) => {
  const password = demoPassword();
  if (!password) {
    const [result] = await pool.query('DELETE FROM user_credentials WHERE isDemo = 1');
    if (result.affectedRows) console.log('demo.status: demo logins removed');
    const [[{ count }]] = await pool.query("SELECT COUNT(*) AS count FROM user_credentials WHERE role = 'admin'");
    if (!count) console.warn('demo.warn: nobody can log in as admin yet. Set DEMO_PASSWORD (8+ characters) and restart.');
    return;
  }

  await pool.query(
    "INSERT IGNORE INTO patients (id, name, email, status, registeredDate) VALUES (?, 'Demo Patient', ?, 'Active', CURDATE())",
    [DEMO_PATIENT_ID, DEMO_USERNAMES.patient]
  );

  for (const [role, username] of Object.entries(DEMO_USERNAMES)) {
    const [existing] = await pool.query('SELECT id, password, isDemo FROM user_credentials WHERE username = ?', [username]);
    if (existing.length) {
      if (existing[0].isDemo && !bcrypt.compareSync(password, existing[0].password)) {
        await pool.query('UPDATE user_credentials SET password = ?, tokenVersion = tokenVersion + 1 WHERE id = ?',
          [bcrypt.hashSync(password, 10), existing[0].id]);
      }
      continue;
    }
    let userId = DEMO_PATIENT_ID;
    if (PEOPLE[role]) {
      // Use the first person of that role who has no login of their own.
      const [people] = await pool.query(`SELECT id FROM ${PEOPLE[role]} ORDER BY id`);
      const [taken] = await pool.query('SELECT userId FROM user_credentials WHERE role = ?', [role]);
      const used = new Set(taken.map((t) => t.userId));
      const person = people.find((p) => !used.has(String(p.id)));
      if (!person) continue;
      userId = String(person.id);
    }
    await pool.query('INSERT INTO user_credentials (userId, username, password, role, isDemo) VALUES (?, ?, ?, ?, 1)',
      [userId, username, bcrypt.hashSync(password, 10), role]);
  }
  console.log('demo.status: one demo login per role is active');
};

module.exports = { DEMO_USERNAMES, demoPassword, syncDemoAccounts };
