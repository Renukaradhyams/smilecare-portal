const { pool } = require('../config/db');
const { getNextId } = require('./sequenceService');
const { today } = require('../utils/clinicTime');

const METHODS = ['Cash', 'UPI', 'Card', 'Insurance'];

const createInvoice = async (connection, { patientId, description, amount, source = 'clinic', sourceId = null, createdBy = null }) => {
  const id = await getNextId('invoice_id', 'INV', connection);
  await (connection || pool).query(
    'INSERT INTO invoices (id, patientId, description, amount, source, sourceId, createdBy, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [id, patientId, description, amount, source, sourceId, createdBy, today()]
  );
  return id;
};

module.exports = { METHODS, createInvoice };
