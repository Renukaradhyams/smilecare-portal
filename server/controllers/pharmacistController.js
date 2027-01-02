const { pool } = require('../config/db');
const notificationService = require('../services/notificationService');
const { createInvoice } = require('../services/billingService');
const { HttpError, handle, clean } = require('../utils/http');
const { isDate, today } = require('../utils/clinicTime');

// MySQL returns the JSON column as an array, MariaDB as text. Always answer with an array.
const parseMedicines = (rx) => {
  let medicines = rx.medicines;
  if (typeof medicines === 'string') { try { medicines = JSON.parse(medicines); } catch { medicines = []; } }
  return { ...rx, medicines: Array.isArray(medicines) ? medicines : [], totalAmount: Number(rx.totalAmount || 0) };
};
const asMedicine = (m) => ({ ...m, expired: Boolean(m.expiry && m.expiry < today()), price: Number(m.price), stock: Number(m.stock) });

const getMedicines = handle(async (_req, res) => {
  const [rows] = await pool.query('SELECT * FROM medicines ORDER BY name');
  res.json({ success: true, count: rows.length, data: rows.map(asMedicine) });
});

const medicineFields = (b) => {
  const name = clean(b?.name, 120);
  const price = Number(b?.price);
  const stock = Number(b?.stock);
  if (!name) throw new HttpError(400, 'Enter the medicine name');
  if (!(price >= 0)) throw new HttpError(400, 'Enter a valid price');
  if (!Number.isInteger(stock) || stock < 0) throw new HttpError(400, 'Enter a valid stock quantity');
  if (b.expiry && !isDate(b.expiry)) throw new HttpError(400, 'Enter a valid expiry date');
  return [name, clean(b.type, 50) || 'Tablet', price, stock, isDate(b.expiry) ? b.expiry : null];
};

const createMedicine = handle(async (req, res) => {
  const fields = medicineFields(req.body);
  const [[{ maxId }]] = await pool.query("SELECT MAX(CAST(SUBSTRING(id, 2) AS UNSIGNED)) AS maxId FROM medicines WHERE id REGEXP '^[Mm][0-9]+$'");
  const id = `m${Number(maxId || 0) + 1}`;
  await pool.query('INSERT INTO medicines (id, name, type, price, stock, expiry) VALUES (?, ?, ?, ?, ?, ?)', [id, ...fields]);
  res.status(201).json({ success: true, message: 'Medicine added', id });
});

const updateMedicine = handle(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM medicines WHERE id = ?', [req.params.id]);
  if (!rows.length) throw new HttpError(404, 'Medicine not found');
  await pool.query('UPDATE medicines SET name = ?, type = ?, price = ?, stock = ?, expiry = ? WHERE id = ?',
    [...medicineFields({ ...rows[0], ...req.body }), req.params.id]);
  res.json({ success: true, message: 'Medicine updated' });
});

// Adds or removes units in one step, so two people updating stock do not overwrite each other.
const adjustStock = handle(async (req, res) => {
  const change = Number(req.body?.change);
  if (!Number.isInteger(change) || change === 0) throw new HttpError(400, 'Enter how many units to add or remove');
  const [r] = await pool.query('UPDATE medicines SET stock = stock + ? WHERE id = ? AND stock + ? >= 0', [change, req.params.id, change]);
  if (!r.affectedRows) throw new HttpError(400, 'There is not that much stock to remove');
  const [[row]] = await pool.query('SELECT * FROM medicines WHERE id = ?', [req.params.id]);
  res.json({ success: true, message: 'Stock updated', data: asMedicine(row) });
});

const deleteMedicine = handle(async (req, res) => {
  await pool.query('DELETE FROM medicines WHERE id = ?', [req.params.id]);
  res.json({ success: true, message: 'Medicine deleted' });
});

const getAllPrescriptions = handle(async (_req, res) => {
  const [rows] = await pool.query(
    `SELECT pr.*, COALESCE(p.name, pr.patientName, 'Unknown patient') AS patientName, COALESCE(d.name, pr.doctorName, '') AS doctorName
     FROM prescriptions pr LEFT JOIN patients p ON pr.patientId = p.id LEFT JOIN doctors d ON pr.doctorId = d.id
     WHERE pr.status <> 'No Medicines' ORDER BY pr.createdAt DESC`
  );
  res.json({ success: true, count: rows.length, data: rows.map(parseMedicines) });
});

const NEXT = { Pending: ['Prepared', 'Dispensed'], Prepared: ['Dispensed'] };

// Dispensing takes the units out of stock and raises the bill, all together or not at all.
const updatePrescriptionStatus = handle(async (req, res) => {
  const status = String(req.body?.status || '');
  const connection = await pool.getConnection();
  let rx;
  try {
    await connection.beginTransaction();
    const [rows] = await connection.query('SELECT * FROM prescriptions WHERE id = ? FOR UPDATE', [req.params.id]);
    if (!rows.length) throw new HttpError(404, 'Prescription not found');
    rx = parseMedicines(rows[0]);
    if (!(NEXT[rx.status] || []).includes(status)) throw new HttpError(400, `This prescription is already ${rx.status.toLowerCase()}`);
    if (status === 'Dispensed') {
      for (const item of rx.medicines) {
        const [meds] = item.id
          ? await connection.query('SELECT id, name, stock, expiry FROM medicines WHERE id = ? FOR UPDATE', [item.id])
          : await connection.query('SELECT id, name, stock, expiry FROM medicines WHERE name = ? FOR UPDATE', [item.name]);
        const quantity = Number(item.quantity) || 0;
        if (!meds.length) throw new HttpError(409, `${item.name} is not in the stock list. Add it before dispensing.`);
        if (meds[0].expiry && meds[0].expiry < today()) throw new HttpError(409, `${meds[0].name} expired on ${meds[0].expiry}. Update the stock with a new batch before dispensing.`);
        if (meds[0].stock < quantity) throw new HttpError(409, `Not enough ${meds[0].name}: need ${quantity}, only ${meds[0].stock} in stock`);
        await connection.query('UPDATE medicines SET stock = stock - ? WHERE id = ?', [quantity, meds[0].id]);
      }
      if (rx.totalAmount > 0) {
        await createInvoice(connection, {
          patientId: rx.patientId, description: `Medicines (${rx.medicines.map((m) => m.name).join(', ')})`.slice(0, 255),
          amount: rx.totalAmount, source: 'pharmacy', sourceId: rx.id, createdBy: req.user.name,
        });
      }
    }
    await connection.query('UPDATE prescriptions SET status = ? WHERE id = ?', [status, rx.id]);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  await notificationService.create({
    title: 'Prescription updated', message: `Prescription ${rx.id} is now ${status.toLowerCase()}.`,
    fromUser: req.user.name, toUser: rx.doctorId, targetRole: 'doctor',
  });
  res.json({ success: true, message: `Marked as ${status}` });
});

module.exports = {
  parseMedicines, getMedicines, createMedicine, updateMedicine, adjustStock, deleteMedicine, getAllPrescriptions, updatePrescriptionStatus,
};
