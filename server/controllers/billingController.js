const { pool } = require('../config/db');
const { HttpError, handle, clean } = require('../utils/http');
const { METHODS, createInvoice } = require('../services/billingService');

const listInvoices = handle(async (_req, res) => {
  const [rows] = await pool.query(
    "SELECT i.*, COALESCE(p.name, 'Unknown patient') AS patientName, p.phone AS patientPhone FROM invoices i LEFT JOIN patients p ON p.id = i.patientId ORDER BY i.createdAt DESC"
  );
  res.json({ success: true, count: rows.length, data: rows.map((r) => ({ ...r, amount: Number(r.amount) })) });
});

const addInvoice = handle(async (req, res) => {
  const b = req.body || {};
  const [patients] = await pool.query('SELECT id FROM patients WHERE id = ?', [clean(b.patientId, 50)]);
  if (!patients.length) throw new HttpError(400, 'Choose a patient');
  const description = clean(b.description, 255);
  if (!description) throw new HttpError(400, 'Enter what the bill is for');
  const amount = Math.round(Number(b.amount) * 100) / 100;
  if (!(amount > 0) || amount > 10000000) throw new HttpError(400, 'Enter a valid amount');
  const id = await createInvoice(null, { patientId: patients[0].id, description, amount, createdBy: req.user.name });
  res.status(201).json({ success: true, message: `Bill ${id} created`, id });
});

const payInvoice = handle(async (req, res) => {
  const method = String(req.body?.method || '');
  if (!METHODS.includes(method)) throw new HttpError(400, 'Choose how it was paid');
  const [r] = await pool.query("UPDATE invoices SET status = 'Paid', paymentMethod = ?, paidAt = ? WHERE id = ? AND status = 'Pending'", [method, new Date(), req.params.id]);
  if (!r.affectedRows) throw new HttpError(409, 'This bill is not pending');
  res.json({ success: true, message: 'Payment recorded' });
});

const cancelInvoice = handle(async (req, res) => {
  const [r] = await pool.query("UPDATE invoices SET status = 'Cancelled' WHERE id = ? AND status = 'Pending'", [req.params.id]);
  if (!r.affectedRows) throw new HttpError(409, 'Only a pending bill can be cancelled');
  res.json({ success: true, message: 'Bill cancelled' });
});

// Admin only. The bill stays on record with who refunded it and why; write a new bill for the right amount.
const refundInvoice = handle(async (req, res) => {
  const reason = clean(req.body?.reason, 255);
  if (!reason) throw new HttpError(400, 'Enter the reason for the refund');
  const [r] = await pool.query(
    "UPDATE invoices SET status = 'Refunded', refundReason = ?, refundedBy = ?, refundedAt = ? WHERE id = ? AND status = 'Paid'",
    [reason, req.user.name, new Date(), req.params.id]
  );
  if (!r.affectedRows) throw new HttpError(409, 'Only a paid bill can be refunded');
  res.json({ success: true, message: 'Refund recorded' });
});

module.exports = { refundInvoice, listInvoices, addInvoice, payInvoice, cancelInvoice };
