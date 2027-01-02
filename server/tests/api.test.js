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
  server = spawn(process.execPath, [path.join(__dirname, '../../server.js')], { env: { ...process.env, PORT: String(PORT), FORM_LIMIT: '200' }, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((resolve, reject) => {
    server.stdout.on('data', (d) => { if (String(d).includes('initialization complete')) resolve(); });
    setTimeout(() => reject(new Error('server did not start')), 30000).unref();
  });
  for (const [role, name] of Object.entries(USERS)) {
    const data = ok(await call('POST', '/login', { body: { email: `${name}@aradhya.demo`, password, role } }));
    tokens[role] = data.token;
    users[role] = data[role];
  }
});
after(() => server?.kill());

// Gives every doctor all-day hours, so the tests can book "today" at any hour of the day.
const openAllDay = async () => {
  const { data } = ok(await call('GET', '/admin/doctors', { as: 'admin' }));
  for (const d of data) ok(await call('PATCH', `/admin/doctors/${d.id}`, { as: 'admin', body: { workingHoursStart: '00:00', workingHoursEnd: '23:55', slotDuration: 5 } }));
  ok(await call('PUT', '/admin/settings', { as: 'admin', body: { closedDays: '' } }));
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
  for (const [email, pass, role] of [['admin@smilecare.in', 'admin123', 'admin'], ['anita@smilecare.in', 'password123', 'doctor'], ['admin@aradhya.demo', 'wrong-pass', 'admin'], ['admin@aradhya.demo', password, 'doctor']]) {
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

test('public booking: checks input, keeps family members apart, tracking stays private', { skip }, async () => {
  const date = plus(4);
  const slots = await freeSlots(date);
  const mine = phone();
  const body = { patientName: 'Kavya Rao', patientPhone: mine, patientEmail: '', doctorId: users.doctor.id, date, timeSlot: slots[0], treatmentType: 'Root Canal' };
  const { appointment } = ok(await call('POST', '/appointments', { body }), 201);
  ok(await call('POST', '/appointments', { body: { ...body, patientName: 'Arjun Rao', timeSlot: slots[1] } }), 201);
  const list = ok(await call('GET', '/admin/patients', { as: 'staff' })).data.filter((p) => p.phone === mine);
  assert.deepEqual(list.map((p) => p.name).sort(), ['Arjun Rao', 'Kavya Rao']);
  ok(await call('POST', '/appointments', { body: { ...body, patientName: ' kavya  RAO', patientPhone: `+91 ${mine}`, timeSlot: slots[5] } }), 201);
  assert.equal(ok(await call('GET', '/admin/patients', { as: 'staff' })).data.filter((p) => p.phone?.endsWith(mine)).length, 2);
  const tracked = ok(await call('GET', `/appointments/track/${appointment.id}`));
  assert.equal(tracked.patientName, 'Kavya R.');
  assert.ok(!('treatmentType' in tracked) && !('patientPhone' in tracked));
  for (const bad of [{ date: plus(-1) }, { date: '2027-02-31' }, { timeSlot: 'whenever' }, { patientPhone: '12' }, { patientEmail: 'not-an-email' }, { doctorId: 'nobody' }]) {
    assert.equal((await call('POST', '/appointments', { body: { ...body, timeSlot: slots[2], patientName: 'Kavya Rao', ...bad } })).status, 400, JSON.stringify(bad));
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
  // A child with the same phone gets a separate record
  const child = ok(await call('POST', '/register', { body: { ...body, name: 'New Child', email: `c${mine}@example.com` } }), 201);
  assert.notEqual(child.patient.id, patient.id);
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

test('times never overlap, even after the visit length changes', { skip }, async () => {
  const doctor = (body) => call('PATCH', `/admin/doctors/${users.doctor.id}`, { as: 'admin', body });
  const date = plus(20);
  ok(await doctor({ workingHoursStart: '09:00', workingHoursEnd: '12:00', slotDuration: 30 }));
  const body = { patientName: 'Long Visit', patientPhone: phone(), doctorId: users.doctor.id, date, treatmentType: 'Cleaning' };
  ok(await call('POST', '/appointments', { body: { ...body, timeSlot: '09:00 AM - 09:30 AM' } }), 201);
  ok(await doctor({ slotDuration: 15 }));
  assert.equal((await freeSlots(date))[0], '09:30 AM - 09:45 AM');
  assert.equal((await call('POST', '/appointments', { body: { ...body, patientName: 'Other', timeSlot: '09:15 AM - 09:30 AM' } })).status, 409);
  await openAllDay();
});

test('a patient cannot see two doctors at the same time', { skip }, async () => {
  const other = ok(await call('GET', '/doctors')).find((d) => d.id !== users.doctor.id);
  const date = plus(21);
  const [timeSlot] = await freeSlots(date);
  const body = { patientName: 'Two Places', patientPhone: phone(), date, timeSlot, treatmentType: 'Cleaning' };
  ok(await call('POST', '/appointments', { body: { ...body, doctorId: users.doctor.id } }), 201);
  assert.equal((await call('POST', '/appointments', { body: { ...body, doctorId: other.id } })).status, 409);
});

test('closed weekdays, holidays and doctor leave', { skip }, async () => {
  const other = ok(await call('GET', '/doctors')).find((d) => d.id !== users.doctor.id);
  const date = plus(25);
  const [timeSlot] = await freeSlots(date);
  const body = { patientName: 'Holiday', patientPhone: phone(), doctorId: users.doctor.id, date, timeSlot, treatmentType: 'Cleaning' };
  const booked = ok(await call('POST', '/appointments', { body }), 201).appointment;
  const leave = ok(await call('POST', '/closures', { as: 'staff', body: { doctorId: users.doctor.id, fromDate: date, toDate: date } }), 201);
  assert.deepEqual(leave.affected.map((a) => a.id), [booked.id]);
  assert.equal((await freeSlots(date)).length, 0);
  assert.ok((await freeSlots(date, other.id)).length > 0);
  const slot2 = (await freeSlots(plus(26)))[0];
  ok(await call('POST', '/closures', { as: 'admin', body: { fromDate: plus(26), toDate: plus(27), reason: 'Festival' } }), 201);
  assert.equal((await call('POST', '/admin/appointments', { as: 'staff', body: { ...body, date: plus(26), timeSlot: slot2 } })).status, 400);
  assert.equal((await call('PATCH', `/admin/appointments/${booked.id}/reschedule`, { as: 'staff', body: { date: plus(27), timeSlot } })).status, 400);
  for (const c of ok(await call('GET', '/closures', { as: 'staff' })).data) ok(await call('DELETE', `/closures/${c.id}`, { as: 'staff' }));
  const weekday = String(new Date(`${date}T00:00:00Z`).getUTCDay());
  ok(await call('PUT', '/admin/settings', { as: 'admin', body: { closedDays: weekday } }));
  assert.match(ok(await call('GET', `/available-slots?date=${date}&doctorId=${other.id}`)).closed, /closed on/);
  ok(await call('PUT', '/admin/settings', { as: 'admin', body: { closedDays: '' } }));
  assert.equal((await call('POST', '/closures', { as: 'doctor', body: { fromDate: date } })).status, 403);
});

test('visit status follows a sensible order', { skip }, async () => {
  const date = plus(22);
  const [timeSlot] = await freeSlots(date);
  const { id } = ok(await call('POST', '/appointments', { body: { patientName: 'Future', patientPhone: phone(), doctorId: users.doctor.id, date, timeSlot, treatmentType: 'Cleaning' } }), 201).appointment;
  const set = async (status) => (await call('PATCH', `/admin/appointments/${id}/status`, { as: 'staff', body: { status } })).status;
  assert.equal(await set('Completed'), 400);
  assert.equal(await set('No Show'), 400);
  assert.equal(await set('Cancelled'), 200);
  assert.equal(await set('In Progress'), 400);
  assert.equal(await set('Scheduled'), 200);
});

test('expired medicine is stopped at prescribing and at dispensing', { skip }, async () => {
  const { id } = ok(await call('POST', '/pharmacist/medicines', { as: 'pharmacist', body: { name: 'Batch A', price: 10, stock: 20, expiry: plus(5) } }), 201);
  const prescribe = () => call('POST', '/doctor/prescription', { as: 'doctor', body: { patientId: users.patient.id, medicines: [{ id, quantity: 1 }] } });
  const rx = ok(await prescribe(), 201);
  ok(await call('PATCH', `/pharmacist/medicines/${id}`, { as: 'pharmacist', body: { expiry: plus(-1) } }));
  assert.equal((await prescribe()).status, 409);
  const dispense = () => call('PATCH', `/pharmacist/prescriptions/${rx.id}/status`, { as: 'pharmacist', body: { status: 'Dispensed' } });
  assert.equal((await dispense()).status, 409);
  ok(await call('PATCH', `/pharmacist/medicines/${id}`, { as: 'pharmacist', body: { expiry: todayIST() } }));
  ok(await dispense());
});

test('refunds: admin only, with a reason, and out of the totals', { skip }, async () => {
  const { id } = ok(await call('POST', '/billing', { as: 'staff', body: { patientId: users.patient.id, description: 'Consultation', amount: 500 } }), 201);
  const refund = (as, reason) => call('POST', `/billing/${id}/refund`, { as, body: { reason } });
  assert.equal((await refund('admin', 'Too early')).status, 409);
  ok(await call('POST', `/billing/${id}/pay`, { as: 'staff', body: { method: 'Cash' } }));
  const paid = async () => ok(await call('GET', '/admin/reports', { as: 'admin' })).billing.paid;
  const before = await paid();
  assert.equal((await refund('staff', 'Wrong amount')).status, 403);
  assert.equal((await refund('admin', ' ')).status, 400);
  ok(await refund('admin', 'Wrong amount'));
  assert.equal((await refund('admin', 'Again')).status, 409);
  assert.equal(await paid(), before - 500);
});

test('the same person is added once; bad details are refused', { skip }, async () => {
  const body = { name: 'Only Once', phone: phone() };
  const results = await Promise.all([1, 2, 3, 4].map(() => call('POST', '/admin/patients', { as: 'staff', body })));
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409, 409, 409]);
  const reg = { name: 'Race Reg', email: `r${body.phone}@example.com`, phone: phone(), password: 'long-enough-1' };
  const regs = await Promise.all([1, 2, 3].map(() => call('POST', '/register', { body: reg })));
  assert.deepEqual(regs.map((r) => r.status).sort(), [201, 409, 409]);
  for (const bad of [{ age: '5.7' }, { age: 400 }, { email: 'x' }, { phone: 'abc' }, { assignedDoctorId: 'nobody' }]) {
    assert.equal((await call('POST', '/admin/patients', { as: 'staff', body: { name: 'Bad', phone: phone(), ...bad } })).status, 400, JSON.stringify(bad));
  }
  for (const bad of [{ phone: '' }, { email: 'x' }, { openTime: 'banana' }, { openTime: '21:00' }, { address: ' ' }, { closedDays: '9' }]) {
    assert.equal((await call('PUT', '/admin/settings', { as: 'admin', body: bad })).status, 400, JSON.stringify(bad));
  }
  assert.equal((await call('POST', '/admin/credentials', { as: 'admin', body: { role: 'staff', newName: 'Desk', username: 'desk two', password: 'long-enough-1' } })).status, 400);
});

test('walk-in: instant token, no double entry, vitals checked and shown to the doctor', { skip }, async () => {
  const body = { patientName: 'Walk Kumar', patientPhone: phone(), age: 40, gender: 'Male', doctorId: users.doctor.id, treatmentType: 'Consultation' };
  const walk = ok(await call('POST', '/admin/walk-in', { as: 'staff', body }), 201);
  assert.ok(walk.tokenNumber >= 1);
  assert.equal((await call('POST', '/admin/walk-in', { as: 'staff', body })).status, 409);
  assert.equal((await call('POST', '/admin/walk-in', { as: 'doctor', body })).status, 403);
  const vitals = (as, v) => call('POST', `/admin/appointments/${walk.id}/vitals`, { as, body: v });
  for (const bad of [{}, { systolic: 120 }, { systolic: 80, diastolic: 120 }, { temperature: 37 }, { pulse: 'x' }]) assert.equal((await vitals('staff', bad)).status, 400, JSON.stringify(bad));
  ok(await vitals('staff', { systolic: 130, diastolic: 85, temperature: 98.6, weight: 70.5 }));
  ok(await vitals('doctor', { systolic: 128, diastolic: 84, temperature: 98.6, weight: 70.5 }));
  assert.equal((await vitals('patient', { pulse: 80 })).status, 403);
  const mine = ok(await call('GET', '/doctor/dashboard-stats', { as: 'doctor' })).appointments.find((a) => a.id === walk.id);
  assert.deepEqual([mine.status, mine.vitals.systolic, mine.vitals.weight], ['Waiting', 128, 70.5]);
  // A doctor on leave needs a second yes
  const other = ok(await call('GET', '/doctors')).find((d) => d.id !== users.doctor.id);
  ok(await call('POST', '/closures', { as: 'staff', body: { doctorId: other.id, fromDate: todayIST() } }), 201);
  assert.equal((await call('POST', '/admin/walk-in', { as: 'staff', body: { ...body, doctorId: other.id } })).status, 409);
  ok(await call('POST', '/admin/walk-in', { as: 'staff', body: { ...body, doctorId: other.id, anyway: true } }), 201);
  for (const c of ok(await call('GET', '/closures', { as: 'staff' })).data) ok(await call('DELETE', `/closures/${c.id}`, { as: 'staff' }));
});

test('patient files: real type checked, private to the patient, size limited', { skip }, async () => {
  const send = (as, id, data, title = 'Blood test', category = 'Lab report') => fetch(`${base}/admin/patients/${id}/files`, {
    method: 'POST', body: data, headers: { Authorization: `Bearer ${tokens[as]}`, 'Content-Type': 'application/octet-stream', 'X-File-Title': encodeURIComponent(title), 'X-File-Category': encodeURIComponent(category) },
  });
  const pdf = Buffer.from('%PDF-1.4 test');
  const mine = users.patient.id;
  const added = await send('staff', mine, pdf, 'ರಕ್ತ ಪರೀಕ್ಷೆ');
  assert.equal(added.status, 201);
  const { id } = await added.json();
  assert.equal((await send('staff', mine, Buffer.from('<script>alert(1)</script>'))).status, 400);
  assert.equal((await send('staff', mine, pdf, 'x', 'Anything')).status, 400);
  assert.equal((await send('patient', mine, pdf)).status, 403);
  assert.equal((await send('staff', mine, Buffer.concat([pdf, Buffer.alloc(5 * 1024 * 1024)]))).status, 413);
  const open = (as, f) => fetch(`${base}/files/${f}`, { headers: as ? { Authorization: `Bearer ${tokens[as]}` } : {} });
  const got = await open('patient', id);
  assert.equal(got.headers.get('content-type'), 'application/pdf');
  assert.equal(await got.text(), '%PDF-1.4 test');
  assert.equal(ok(await call('GET', '/patient/me', { as: 'patient' })).files.find((f) => f.id === id).title, 'ರಕ್ತ ಪರೀಕ್ಷೆ');
  const someone = ok(await call('POST', '/admin/patients', { as: 'staff', body: { name: 'File Owner', phone: phone() } }), 201).id;
  const theirs = (await (await send('doctor', someone, pdf)).json()).id;
  assert.equal((await open('patient', theirs)).status, 404);
  assert.equal((await open('pharmacist', theirs)).status, 403);
  assert.equal((await open(null, theirs)).status, 401);
  assert.equal((await call('DELETE', `/files/${theirs}`, { as: 'doctor' })).status, 403);
  ok(await call('DELETE', `/files/${theirs}`, { as: 'admin' }));
});

test('itemised bills: price list, discount, part payments, day closing', { skip }, async () => {
  const name = `Scaling ${Date.now()}`;
  assert.equal((await call('POST', '/services', { as: 'staff', body: { name, price: 800 } })).status, 403);
  ok(await call('POST', '/services', { as: 'admin', body: { name, price: 800 } }), 201);
  assert.equal((await call('POST', '/services', { as: 'admin', body: { name, price: 900 } })).status, 409);
  assert.equal(ok(await call('GET', '/services', { as: 'staff' })).data.find((s) => s.name === name).price, 800);
  const day = async () => ok(await call('GET', '/billing/day', { as: 'staff' }));
  const before = await day();
  const items = [{ name, price: 800, quantity: 2 }, { name: 'X-ray', price: 250.5, quantity: 1 }];
  const make = (extra) => call('POST', '/billing', { as: 'staff', body: { patientId: users.patient.id, items, ...extra } });
  for (const bad of [{ discount: 1850.5 }, { discount: -5 }, { items: [{ name: 'x', price: 10, quantity: 0 }] }, { items: [{ name: '', price: 10 }] }]) assert.equal((await make(bad)).status, 400, JSON.stringify(bad));
  const { id } = ok(await make({ discount: 50.5 }), 201);
  const bill = async () => ok(await call('GET', '/billing', { as: 'staff' })).data.find((b) => b.id === id);
  assert.deepEqual([(await bill()).amount, (await bill()).balance], [1800, 1800]);
  const pay = (body) => call('POST', `/billing/${id}/pay`, { as: 'staff', body });
  assert.equal((await pay({ method: 'Cash', amount: 1800.01 })).status, 400);
  ok(await pay({ method: 'Cash', amount: 500 }));
  assert.deepEqual([(await bill()).status, (await bill()).balance], ['Pending', 1300]);
  assert.equal((await call('POST', `/billing/${id}/cancel`, { as: 'staff' })).status, 409);
  const both = await Promise.all([pay({ method: 'UPI' }), pay({ method: 'UPI' })]);
  assert.deepEqual(both.map((r) => r.status).sort(), [200, 409]);
  assert.deepEqual([(await bill()).status, (await bill()).paymentMethod], ['Paid', 'Mixed']);
  const net = (d, m) => d.methods.find((x) => x.method === m).net;
  let after = await day();
  assert.deepEqual([net(after, 'Cash') - net(before, 'Cash'), net(after, 'UPI') - net(before, 'UPI'), after.total - before.total], [500, 1300, 1800]);
  ok(await call('POST', `/billing/${id}/refund`, { as: 'admin', body: { reason: 'Test' } }));
  after = await day();
  assert.equal(after.total, before.total);
  assert.equal((await call('GET', '/billing/day', { as: 'doctor' })).status, 403);
});

test('follow-ups: listed when due, gone once booked or closed', { skip }, async () => {
  const add = async (days) => {
    const id = ok(await call('POST', '/admin/patients', { as: 'staff', body: { name: 'Return Visit', phone: phone() } }), 201).id;
    const rx = await call('POST', '/doctor/prescription', { as: 'doctor', body: { patientId: id, diagnosis: 'Review', followUpDate: plus(days) } });
    return { id, rx };
  };
  const listed = async (id) => ok(await call('GET', '/follow-ups', { as: 'staff' })).data.some((f) => f.patientId === id);
  assert.equal((await add(0)).rx.status, 400);
  const soon = await add(3);
  const later = await add(30);
  assert.deepEqual([await listed(soon.id), await listed(later.id)], [true, false]);
  const date = plus(3);
  ok(await call('POST', '/admin/appointments', { as: 'staff', body: { patientId: soon.id, doctorId: users.doctor.id, date, timeSlot: (await freeSlots(date))[0], treatmentType: 'Consultation' } }), 201);
  assert.equal(await listed(soon.id), false);
  const closed = await add(2);
  ok(await call('POST', `/follow-ups/${closed.rx.data.id}/done`, { as: 'staff' }));
  assert.equal(await listed(closed.id), false);
});

test('activity log: names who did what, admin only, no failed actions', { skip }, async () => {
  await new Promise((r) => { setTimeout(r, 300); });
  assert.equal((await call('GET', '/admin/activity', { as: 'staff' })).status, 403);
  const { data } = ok(await call('GET', '/admin/activity', { as: 'admin' }));
  for (const action of ['Took a payment', 'Refunded a bill', 'Wrote a prescription', 'Closed a follow-up']) assert.ok(data.some((a) => a.action === action && a.target && a.userName), action);
  assert.equal((await call('PUT', '/admin/settings', { as: 'admin', body: { upiId: 'nonsense' } })).status, 400);
  ok(await call('PUT', '/admin/settings', { as: 'admin', body: { upiId: 'clinic@okbank' } }));
  assert.equal(ok(await call('GET', '/clinic')).data.upiId, 'clinic@okbank');
});

test('demo data: admin only, confirmed, replaces old records and keeps the clinic', { skip }, async () => {
  const load = (as, confirm) => call('POST', '/admin/demo-data', { as, body: { confirm } });
  assert.equal((await load('staff', 'DELETE')).status, 403);
  assert.equal((await load('admin', 'yes')).status, 400);
  const count = async (url, as = 'admin') => ok(await call('GET', url, { as })).data.length;
  const kept = [await count('/admin/doctors'), await count('/pharmacist/medicines'), await count('/admin/credentials')];
  for (let i = 0; i < 2; i += 1) { // pressing it again gives the same clinic, not a double one
    const r = ok(await load('admin', 'DELETE'));
    assert.equal(r.patients, 17);
    assert.ok(r.appointments >= 45 && r.bills >= 25, JSON.stringify(r));
  }
  assert.deepEqual([await count('/admin/doctors'), await count('/pharmacist/medicines'), await count('/admin/credentials')], kept);
  const all = ok(await call('GET', '/admin/patients', { as: 'admin' })).data;
  assert.ok(all.every((p) => p.phone.startsWith('00000')) && !all.some((p) => p.name === 'Kavya Rao'));
  const queue = ok(await call('GET', '/staff/live-queue', { as: 'staff' })).data;
  for (const s of ['Completed', 'In Progress', 'Waiting', 'Scheduled']) assert.ok(queue.some((a) => a.status === s), s);
  const seen = ok(await call('GET', '/admin/appointments', { as: 'admin' })).data.filter((a) => a.timeSlot !== 'Walk-in' && !['Cancelled', 'No Show'].includes(a.status)).map((a) => `${a.doctorId} ${a.date} ${a.timeSlot}`);
  assert.equal(new Set(seen).size, seen.length, 'no double bookings');
  const me = ok(await call('GET', '/patient/me', { as: 'patient' }));
  assert.ok(me.files.length && me.prescriptions.length && me.invoices.some((i) => i.balance > 0) && me.appointments.length);
  assert.ok(await count('/follow-ups', 'staff') >= 3);
  const paid = ok(await call('GET', '/admin/reports', { as: 'admin' }));
  assert.ok(paid.monthly.every((m) => m.revenue > 0), JSON.stringify(paid.monthly));
});

test('repeated wrong passwords are blocked', { skip }, async () => {
  let last;
  for (let i = 0; i < 11; i += 1) last = await call('POST', '/login', { body: { email: 'guess@example.com', password: `guess-${i}`, role: 'admin' } });
  assert.equal(last.status, 429);
});
