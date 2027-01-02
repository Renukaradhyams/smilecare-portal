const { pool } = require('../config/db');
const { HttpError, handle, clean } = require('../utils/http');
const { today, isDate } = require('../utils/clinicTime');
const { METHODS, createInvoice, asInvoice } = require('../services/billingService');

const money = (v) => Math.round(Number(v) * 100) / 100;

const listInvoices = handle(async (_req, res) => {
  const [rows] = await pool.query(
    "SELECT i.*, COALESCE(p.name, 'Unknown patient') AS patientName, p.phone AS patientPhone FROM invoices i LEFT JOIN patients p ON p.id = i.patientId ORDER BY i.createdAt DESC"
  );
  res.json({ success: true, count: rows.length, data: rows.map(asInvoice) });
});

const readItems = (b) => {
  const raw = Array.isArray(b.items) && b.items.length ? b.items : [{ name: b.description, price: b.amount, quantity: 1 }];
  if (raw.length > 30) throw new HttpError(400, 'A bill can have up to 30 lines');
  return raw.map((item) => {
    const name = clean(item?.name, 120);
    const price = money(item?.price);
    const quantity = Number(item?.quantity ?? 1);
    if (!name) throw new HttpError(400, 'Enter what the bill is for');
    if (!(price > 0) || price > 10000000) throw new HttpError(400, `Enter a valid amount for ${name}`);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) throw new HttpError(400, `Enter a valid quantity for ${name}`);
    return { name, price, quantity };
  });
};

const addInvoice = handle(async (req, res) => {
  const b = req.body || {};
  const [patients] = await pool.query('SELECT id FROM patients WHERE id = ?', [clean(b.patientId, 50)]);
  if (!patients.length) throw new HttpError(400, 'Choose a patient');
  const items = readItems(b);
  const subtotal = money(items.reduce((sum, i) => sum + i.price * i.quantity, 0));
  const discount = b.discount === undefined || b.discount === '' ? 0 : money(b.discount);
  if (!(discount >= 0) || discount >= subtotal) throw new HttpError(400, 'The discount must be less than the bill');
  const amount = money(subtotal - discount);
  if (amount > 10000000) throw new HttpError(400, 'Enter a valid amount');
  const description = items.map((i) => (i.quantity > 1 ? `${i.name} x ${i.quantity}` : i.name)).join(', ').slice(0, 255);
  const id = await createInvoice(null, { patientId: patients[0].id, description, amount, items, discount, createdBy: req.user.name });
  res.status(201).json({ success: true, message: `Bill ${id} created`, id });
});

// Holds the bill while money is recorded, so two people cannot take the same payment.
const withInvoice = async (id, fn) => {
  const db = await pool.getConnection();
  try {
    await db.beginTransaction();
    const [rows] = await db.query('SELECT * FROM invoices WHERE id = ? FOR UPDATE', [clean(id, 50)]);
    if (!rows.length) throw new HttpError(404, 'Bill not found');
    const result = await fn(db, asInvoice(rows[0]));
    await db.commit();
    return result;
  } catch (error) { await db.rollback(); throw error; } finally { db.release(); }
};
const addPayment = (db, invoiceId, amount, method, by) =>
  db.query('INSERT INTO payments (invoiceId, amount, method, receivedBy, date, at) VALUES (?, ?, ?, ?, ?, ?)', [invoiceId, amount, method, by, today(), new Date()]);

// Takes the whole balance, or a part of it.
const payInvoice = handle(async (req, res) => {
  const method = String(req.body?.method || '');
  if (!METHODS.includes(method)) throw new HttpError(400, 'Choose how it was paid');
  const left = await withInvoice(req.params.id, async (db, bill) => {
    if (bill.status !== 'Pending') throw new HttpError(409, 'This bill is not pending');
    const amount = req.body.amount === undefined || req.body.amount === '' ? bill.balance : money(req.body.amount);
    if (!(amount > 0) || amount > bill.balance) throw new HttpError(400, `Enter an amount up to ₹${bill.balance}`);
    const paid = money(bill.paidAmount + amount);
    const done = paid >= bill.amount;
    await addPayment(db, bill.id, amount, method, req.user.name);
    await db.query('UPDATE invoices SET paidAmount = ?, paymentMethod = ?, status = ?, paidAt = ? WHERE id = ?',
      [paid, bill.paymentMethod && bill.paymentMethod !== method ? 'Mixed' : method, done ? 'Paid' : 'Pending', done ? new Date() : null, bill.id]);
    return money(bill.amount - paid);
  });
  res.json({ success: true, message: left > 0 ? `Payment recorded. ₹${left} left to pay` : 'Payment recorded' });
});

const cancelInvoice = handle(async (req, res) => {
  await withInvoice(req.params.id, async (db, bill) => {
    if (bill.status !== 'Pending') throw new HttpError(409, 'Only a pending bill can be cancelled');
    if (bill.paidAmount > 0) throw new HttpError(409, 'Money was already taken for this bill. Ask an admin to refund it.');
    await db.query("UPDATE invoices SET status = 'Cancelled' WHERE id = ?", [bill.id]);
  });
  res.json({ success: true, message: 'Bill cancelled' });
});

// Admin only. The bill stays on record with who refunded it and why; write a new bill for the right amount.
const refundInvoice = handle(async (req, res) => {
  const reason = clean(req.body?.reason, 255);
  if (!reason) throw new HttpError(400, 'Enter the reason for the refund');
  await withInvoice(req.params.id, async (db, bill) => {
    if (!['Paid', 'Pending'].includes(bill.status) || bill.paidAmount <= 0) throw new HttpError(409, 'Only a bill with money taken can be refunded');
    const [taken] = await db.query('SELECT method, SUM(amount) AS n FROM payments WHERE invoiceId = ? GROUP BY method', [bill.id]);
    for (const t of taken) if (Number(t.n) > 0) await addPayment(db, bill.id, -Number(t.n), t.method, req.user.name);
    await db.query("UPDATE invoices SET status = 'Refunded', refundReason = ?, refundedBy = ?, refundedAt = ? WHERE id = ?", [reason, req.user.name, new Date(), bill.id]);
  });
  res.json({ success: true, message: 'Refund recorded' });
});

// Everything taken and given back on one day, for closing the cash box.
const dayClosing = handle(async (req, res) => {
  const date = req.query.date || today();
  if (!isDate(date)) throw new HttpError(400, 'Choose a date');
  const [rows] = await pool.query(
    `SELECT pay.id, pay.invoiceId, pay.amount, pay.method, pay.receivedBy, pay.at, COALESCE(p.name, 'Unknown patient') AS patientName
     FROM payments pay JOIN invoices i ON i.id = pay.invoiceId LEFT JOIN patients p ON p.id = i.patientId WHERE pay.date = ? ORDER BY pay.at, pay.id`, [date]
  );
  const payments = rows.map((r) => ({ ...r, amount: Number(r.amount) }));
  const sum = (list) => money(list.reduce((n, r) => n + r.amount, 0));
  const methods = METHODS.map((method) => {
    const own = payments.filter((r) => r.method === method);
    return { method, received: sum(own.filter((r) => r.amount > 0)), refunded: -sum(own.filter((r) => r.amount < 0)) || 0, net: sum(own) };
  });
  res.json({ success: true, date, methods, total: sum(payments), payments });
});

// ---------- Price list ----------
const serviceFields = (b) => {
  const name = clean(b?.name, 120);
  const price = money(b?.price);
  if (!name) throw new HttpError(400, 'Enter the name');
  if (!(price > 0) || price > 10000000) throw new HttpError(400, 'Enter a valid price');
  return { name, price };
};
const unique = (error) => { throw error.code === 'ER_DUP_ENTRY' ? new HttpError(409, 'That name is already in the price list') : error; };
const listServices = handle(async (_req, res) => {
  const [rows] = await pool.query('SELECT id, name, price FROM services ORDER BY name');
  res.json({ success: true, data: rows.map((r) => ({ ...r, price: Number(r.price) })) });
});
const addService = handle(async (req, res) => {
  await pool.query('INSERT INTO services SET ?', [serviceFields(req.body)]).catch(unique);
  res.status(201).json({ success: true, message: 'Added' });
});
const updateService = handle(async (req, res) => {
  const [r] = await pool.query('UPDATE services SET ? WHERE id = ?', [serviceFields(req.body), req.params.id]).catch(unique);
  if (!r.affectedRows) throw new HttpError(404, 'Not found');
  res.json({ success: true, message: 'Saved' });
});
const deleteService = handle(async (req, res) => {
  await pool.query('DELETE FROM services WHERE id = ?', [req.params.id]);
  res.json({ success: true, message: 'Removed' });
});

module.exports = { listInvoices, addInvoice, payInvoice, cancelInvoice, refundInvoice, dayClosing, listServices, addService, updateService, deleteService };
