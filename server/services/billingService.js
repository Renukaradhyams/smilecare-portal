const { pool } = require('../config/db');
const { getNextId } = require('./sequenceService');
const { today } = require('../utils/clinicTime');

const METHODS = ['Cash', 'UPI', 'Card', 'Insurance'];

const createInvoice = async (connection, { patientId, description, amount, items = null, discount = 0, source = 'clinic', sourceId = null, createdBy = null }) => {
  const id = await getNextId('invoice_id', 'INV', connection);
  await (connection || pool).query(
    'INSERT INTO invoices (id, patientId, description, amount, items, discount, source, sourceId, createdBy, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [id, patientId, description, amount, items && JSON.stringify(items), discount, source, sourceId, createdBy, today()]
  );
  return id;
};

// MySQL returns a JSON column as an array, MariaDB as text.
const asInvoice = (row) => {
  let items = row.items;
  if (typeof items === 'string') { try { items = JSON.parse(items); } catch { items = null; } }
  const amount = Number(row.amount);
  const paidAmount = Number(row.paidAmount || 0);
  return {
    ...row, amount, paidAmount, discount: Number(row.discount || 0), balance: row.status === 'Pending' ? Math.round((amount - paidAmount) * 100) / 100 : 0,
    items: Array.isArray(items) && items.length ? items : [{ name: row.description, price: amount + Number(row.discount || 0), quantity: 1 }],
  };
};

module.exports = { METHODS, createInvoice, asInvoice };
