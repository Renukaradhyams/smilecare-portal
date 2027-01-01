const { pool } = require('../config/db');

// Next number in a sequence, e.g. AHM-1101. Safe when several requests arrive together.
const getNextId = async (name, prefix, db = null) => {
  const connection = db || await pool.getConnection();
  try {
    const [result] = await connection.query(
      'UPDATE sequences SET current_value = LAST_INSERT_ID(current_value + 1) WHERE name = ?', [name]
    );
    if (!result.affectedRows) throw new Error(`Sequence '${name}' not found`);
    return `${prefix}-${String(result.insertId).padStart(4, '0')}`;
  } finally {
    if (!db) connection.release();
  }
};

module.exports = { getNextId };
