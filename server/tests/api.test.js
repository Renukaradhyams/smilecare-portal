// Full walk through every role against a real database.
// Run with a throwaway database:  TEST_API=1 DEMO_PASSWORD=... DB_HOST=... npm run test:api
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');

const PORT = 4555;
const base = `http://127.0.0.1:${PORT}/api`;
const password = process.env.DEMO_PASSWORD;
const skip = !process.env.TEST_API && 'set TEST_API=1 and a throwaway database to run';
const USERS = { admin: 'admin', doctor: 'doctor', staff: 'reception', pharmacist: 'pharmacy', patient: 'patient' };
const tokens = {};
const users = {};
let server;

const call = async (method, url, { as, body, token } = {}) => {
  const res = await fetch(base + url, {
    method,
    headers: { 'Content-Type': 'application/json', ...(as || token ? { Authorization: `Bearer ${token || tokens[as]}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json() };
};
const ok = (r, status = 200) => { assert.equal(r.status, status, JSON.stringify(r.data)); return r.data; };

before(async () => {
  if (skip) return;
  server = spawn(process.execPath, [path.join(__dirname, '../../server.js')], { env: { ...process.env, PORT: String(PORT) }, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((resolve, reject) => {
    server.stdout.on('data', (d) => { if (String(d).includes('initialization complete')) resolve(); });
    setTimeout(() => reject(new Error('server did not start')), 30000).unref();
  });
  for (const [role, name] of Object.entries(USERS)) {
    const data = ok(await call('POST', '/login', { body: { email: `${name}@demo.smilecare`, password, role } }));
    tokens[role] = data.token;
    users[role] = data[role];
  }
});
after(() => server?.kill());

// Gives every doctor all-day hours, so the tests can book "today" at any hour of the day.
const openAllDay = async () => {
  const { data } = ok(await call('GET', '/admin/doctors', { as: 'admin' }));
  for (const d of data) ok(await call('PATCH', `/admin/doctors/${d.id}`, { as: 'admin', body: { workingHoursStart: '00:00', workingHoursEnd: '23:55', slotDuration: 5 } }));
};
const todayIST = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
const plus = (days) => new Date(Date.parse(`${todayIST()}T00:00:00Z`) + days * 864e5).toISOString().slice(0, 10);
const freeSlots = async (date, doctorId = users.doctor.id) => ok(await call('GET', `/available-slots?date=${date}&doctorId=${doctorId}`)).slots.filter((s) => s.isAvailable).map((s) => s.time);
const phone = () => `9${String(Math.floor(Math.random() * 1e9)).padStart(9, '0')}`;

test('nothing private opens without a login', { skip }, async () => {
  for (const url of ['/admin/patients', '/admin/credentials', '/admin/low-stock', '/admin/appointments', '/staff/live-queue', '/pharmacist/prescriptions',
    '/billing', '/notifications', '/patient/me', '/tv/queue', '/admin/settings', '/messages', '/db-verify']) {
    assert.equal((await call('GET', url)).status, 401, url);
  }
  assert.equal((await call('DELETE', '/admin/patients/GC01')).status, 401);
  assert.equal((await call('GET', '/admin/patients', { token: 'x.y.z' })).status, 401);
  const doctors = ok(await call('GET', '/doctors'));
  assert.ok(!('email' in doctors[0]) && !('phone' in doctors[0]) && !('password' in doctors[0]));
});

test('each role is kept to its own area', { skip }, async () => {
  const no = [['patient', '/admin/patients'], ['pharmacist', '/admin/patients'], ['doctor', '/admin/credentials'], ['staff', '/admin/credentials'],
    ['staff', '/admin/reports'], ['doctor', '/billing'], ['patient', '/pharmacist/prescriptions'], ['staff', '/patient/me'], ['doctor', '/admin/settings']];
  for (const [as, url] of no) assert.equal((await call('GET', url, { as })).status, 403, `${as} ${url}`);
  assert.equal((await call('DELETE', '/admin/patients/GC01', { as: 'staff' })).status, 403);
});

test('old and wrong logins are refused, and no password is ever sent back', { skip }, async () => {
  for (const [email, pass, role] of [['admin@smilecare.in', 'admin123', 'admin'], ['anita@smilecare.in', 'password123', 'doctor'], ['admin@demo.smilecare', 'wrong-pass', 'admin'], ['admin@demo.smilecare', password, 'doctor']]) {
    assert.equal((await call('POST', '/login', { body: { email, password: pass, role } })).status, 401, email);
  }
  const creds = JSON.stringify(ok(await call('GET', '/admin/credentials', { as: 'admin' })));
  assert.ok(!/password|\$2[aby]\$/i.test(creds));
});

test('a slot can only be booked once, even at the same moment', { skip }, async () => {
  await openAllDay();
  const date = plus(3);
  const [timeSlot] = await freeSlots(date);
  const results = await Promise.all(Array.from({ length: 15 }, (_, i) => call('POST', '/admin/appointments', {
    as: 'staff', body: { patientName: `Race ${i}`, patientPhone: phone(), doctorId: users.doctor.id, date, timeSlot, treatmentType: 'Cleaning' } })));
  assert.equal(results.filter((r) => r.status === 201).length, 1);
  assert.equal(results.filter((r) => r.status === 409).length, 14);
});

test('public booking: checks input, never renames a patient, tracking stays private', { skip }, async () => {
  const date = plus(4);
  const slots = await freeSlots(date);
  const mine = phone();
  const body = { patientName: 'Kavya Rao', patientPhone: mine, patientEmail: '', doctorId: users.doctor.id, date, timeSlot: slots[0], treatmentType: 'Root Canal' };
  const { appointment } = ok(await call('POST', '/appointments', { body }), 201);
  ok(await call('POST', '/appointments', { body: { ...body, patientName: 'Someone Else', timeSlot: slots[1] } }), 201);
  const list = ok(await call('GET', '/admin/patients', { as: 'staff' })).data.filter((p) => p.phone === mine);
  assert.deepEqual(list.map((p) => p.name), ['Kavya Rao']);
  const tracked = ok(await call('GET', `/appointments/track/${appointment.id}`));
  assert.equal(tracked.patientName, 'Kavya R.');
  assert.ok(!('treatmentType' in tracked) && !('patientPhone' in tracked));
  for (const bad of [{ date: plus(-1) }, { date: '2027-02-31' }, { timeSlot: 'whenever' }, { patientPhone: '12' }, { doctorId: 'nobody' }]) {
    assert.equal((await call('POST', '/appointments', { body: { ...body, timeSlot: slots[2], ...bad } })).status, 400, JSON.stringify(bad));
  }
});

test('visit: arrive, token, call, TV, treat, complete', { skip }, async () => {
  const date = todayIST();
  const slots = await freeSlots(date);
  assert.ok(slots.length >= 2, 'needs two free slots left today');
  const book = async (name, slot) => ok(await call('POST', '/admin/appointments', { as: 'staff', body: { patientName: name, patientPhone: phone(), doctorId: users.doctor.id, date, timeSlot: slot, treatmentType: 'Root Canal' } }), 201).appointment;
  const a = await book('Ravi Kumar', slots[0]);
  const b = await book('Sita Devi', slots[1]);
  const status = (id, s, as = 'staff') => call('PATCH', `/admin/appointments/${id}/status`, { as, body: { status: s } });
  assert.equal((await call('POST', `/admin/appointments/${a.id}/call`, { as: 'staff' })).status, 400);
  const [ta, tb] = (await Promise.all([status(a.id, 'Waiting'), status(b.id, 'Waiting')])).map((r) => ok(r).data.tokenNumber);
  assert.ok(ta && tb && ta !== tb);
  ok(await call('POST', `/admin/appointments/${a.id}/call`, { as: 'doctor' }));

  const tv = ok(await call('POST', '/tv/token', { as: 'staff' })).token;
  let board = ok(await call('GET', '/tv/queue', { token: tv }));
  const shown = board.waiting.find((w) => w.id === a.id);
  assert.equal(shown.name, 'Ravi K.');
  assert.ok(shown.calledAt && !('treatmentType' in shown));
  assert.equal((await call('GET', '/admin/patients', { token: tv })).status, 403);

  ok(await status(a.id, 'in progress', 'doctor'));
  board = ok(await call('GET', '/tv/queue', { token: tv }));
  assert.ok(board.serving.some((s) => s.id === a.id));
  ok(await status(a.id, 'Completed', 'doctor'));
  const queue = ok(await call('GET', '/staff/live-queue', { as: 'staff' })).data;
  assert.equal(queue.find((q) => q.id === a.id).status, 'Completed');
  assert.equal((await status(a.id, 'banana')).status, 400);
  ok(await status(b.id, 'cancelled'));
});

test('prescription: diagnosis kept, server prices, stock drops, bill raised and paid', { skip }, async () => {
  const meds = ok(await call('GET', '/pharmacist/medicines', { as: 'doctor' })).data;
  const med = meds.find((m) => m.stock >= 10);
  const created = ok(await call('POST', '/doctor/prescription', { as: 'doctor', body: {
    patientId: users.patient.id, diagnosis: 'Deep cavity', treatmentPlan: 'Root canal', medicines: [{ id: med.id, dosage: '1-0-1', duration: '5 days', quantity: 5, price: 0.01 }], totalAmount: 1 } }), 201);
  assert.equal(created.totalAmount, med.price * 5);
  const big = ok(await call('POST', '/doctor/prescription', { as: 'doctor', body: { patientId: users.patient.id, medicines: [{ id: med.id, quantity: 1000 }] } }), 201);
  const setRx = (id, status) => call('PATCH', `/pharmacist/prescriptions/${id}/status`, { as: 'pharmacist', body: { status } });
  const stock = async () => ok(await call('GET', '/pharmacist/medicines', { as: 'pharmacist' })).data.find((m) => m.id === med.id).stock;
  assert.equal((await setRx(big.id, 'Dispensed')).status, 409);
  assert.equal(await stock(), med.stock);
  ok(await setRx(created.id, 'Prepared'));
  const both = await Promise.all([setRx(created.id, 'Dispensed'), setRx(created.id, 'Dispensed')]);
  assert.equal(both.filter((r) => r.status === 200).length, 1);
  assert.equal(await stock(), med.stock - 5);

  const bill = ok(await call('GET', '/billing', { as: 'staff' })).data.find((i) => i.sourceId === created.id);
  assert.equal(bill.amount, med.price * 5);
  ok(await call('POST', `/billing/${bill.id}/pay`, { as: 'staff', body: { method: 'UPI' } }));
  assert.equal((await call('POST', `/billing/${bill.id}/pay`, { as: 'staff', body: { method: 'UPI' } })).status, 409);
  const reports = ok(await call('GET', '/admin/reports', { as: 'admin' }));
  assert.ok(reports.billing.paid >= bill.amount && reports.monthly.at(-1).revenue >= bill.amount);
  const mine = ok(await call('GET', '/patient/me', { as: 'patient' }));
  const rx = mine.prescriptions.find((p) => p.id === created.id);
  assert.equal(rx.diagnosis, 'Deep cavity');
  assert.ok(Array.isArray(rx.medicines) && mine.invoices.some((i) => i.id === bill.id && i.status === 'Paid'));
});

test('patient: real registration, own data only, no taking over a record', { skip }, async () => {
  const mine = phone();
  const body = { name: 'New Person', email: `p${mine}@example.com`, phone: mine, password: 'long-enough-1' };
  assert.equal((await call('POST', '/register', { body: { ...body, password: 'short' } })).status, 400);
  const { token, patient } = ok(await call('POST', '/register', { body }), 201);
  const me = ok(await call('GET', '/patient/me', { token }));
  assert.equal(me.patient.id, patient.id);
  assert.equal(me.appointments.length, 0);
  assert.equal((await call('POST', '/register', { body: { ...body, email: 'other@example.com', phone: `+91 ${mine}` } })).status, 409);
  const date = plus(5);
  const [timeSlot] = await freeSlots(date);
  const { appointment } = ok(await call('POST', '/patient/appointments', { token, body: { patientId: 'GC01', doctorId: users.doctor.id, date, timeSlot, treatmentType: 'Cleaning' } }), 201);
  assert.equal(appointment.patientName, 'New Person');
  assert.equal((await call('POST', `/patient/appointments/${appointment.id}/cancel`, { as: 'patient' })).status, 404);
  ok(await call('POST', `/patient/appointments/${appointment.id}/cancel`, { token }));
  ok(await call('POST', '/change-password', { token, body: { currentPassword: body.password, newPassword: 'another-long-2' } }));
  assert.equal((await call('GET', '/patient/me', { token })).status, 401);
});

test('notifications are per person; messages, settings and contact form save', { skip }, async () => {
  ok(await call('POST', '/notifications', { as: 'staff', body: { targetRole: 'doctor', message: 'Please come to room 2' } }), 201);
  const unread = async () => ok(await call('GET', '/notifications', { as: 'doctor' })).data.filter((n) => !n.isRead).length;
  assert.ok(await unread() > 0);
  ok(await call('PATCH', '/notifications/read-all', { as: 'doctor' }));
  assert.equal(await unread(), 0);
  ok(await call('PATCH', '/notifications/clear-all', { as: 'doctor' }));
  assert.equal(ok(await call('GET', '/notifications', { as: 'doctor' })).data.length, 0);
  ok(await call('PUT', '/admin/settings', { as: 'admin', body: { openTime: '10:00' } }));
  assert.equal(ok(await call('GET', '/clinic')).data.openTime, '10:00');
  ok(await call('PUT', '/admin/settings', { as: 'admin', body: { openTime: '09:00' } }));
  ok(await call('POST', '/contact', { body: { name: 'Visitor', phone: '9876500000', message: 'Do you treat children?' } }), 201);
  assert.ok(ok(await call('GET', '/messages', { as: 'staff' })).data.some((m) => m.message === 'Do you treat children?'));
});

test('patient edits change only what was sent; records with visits are protected', { skip }, async () => {
  const { id } = ok(await call('POST', '/admin/patients', { as: 'staff', body: { name: 'Edit Me', phone: phone(), bloodGroup: 'O+', age: 30 } }), 201);
  ok(await call('PATCH', `/admin/patients/${id}`, { as: 'staff', body: { address: 'New street' } }));
  const p = ok(await call('GET', `/admin/patients/${id}`, { as: 'staff' })).data;
  assert.deepEqual([p.name, p.bloodGroup, p.age, p.address], ['Edit Me', 'O+', 30, 'New street']);
  assert.match(p.registeredDate, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal((await call('DELETE', `/admin/patients/${users.patient.id}`, { as: 'admin' })).status, 409);
  ok(await call('DELETE', `/admin/patients/${id}`, { as: 'admin' }));
});

test('repeated wrong passwords are blocked', { skip }, async () => {
  let last;
  for (let i = 0; i < 11; i += 1) last = await call('POST', '/login', { body: { email: 'guess@example.com', password: `guess-${i}`, role: 'admin' } });
  assert.equal(last.status, 429);
});
