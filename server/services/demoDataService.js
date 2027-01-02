// Replaces every patient record with a sample clinic built around today's date.
// Only for a demo installation: it refuses to run unless the demo logins are switched on.
const { pool } = require('../config/db');
const { demoPassword } = require('../config/demoAccounts');
const { HttpError } = require('../utils/http');
const { today, addDays, nowMinutes } = require('../utils/clinicTime');
const { slotsForDoctor, slotStart } = require('../utils/slots');
const { getNextId } = require('./sequenceService');
const { getSettings } = require('./settingsService');
const { createInvoice } = require('./billingService');

// Everything that belongs to a patient. Doctors, staff, logins, medicines, prices and settings stay.
const CLEARED = ['appointments', 'prescriptions', 'payments', 'invoices', 'vitals', 'patient_files', 'medical_history', 'dental_chart',
  'notification_reads', 'notifications', 'contact_messages', 'closures', 'activity_log'];

// Numbers starting with 0 belong to nobody, so a demo can never call or message a real person.
const PEOPLE = [
  ['Lakshmi Gowda', 34, 'Female', 'B+'], ['Ramesh Hiremath', 58, 'Male', 'O+'], ['Ananya Shetty', 26, 'Female', 'A+'], ['Imran Sheikh', 41, 'Male', 'AB+'],
  ['Savitha Bhat', 39, 'Female', 'O+'], ['Kiran Desai', 45, 'Male', 'B+'], ['Meghana Joshi', 9, 'Female', 'A+'], ['Basavaraj Patil', 63, 'Male', 'O-'],
  ['Shobha Kulkarni', 52, 'Female', 'B+'], ['Arjun Naik', 12, 'Male', 'A+'], ['Fathima Begum', 37, 'Female', 'O+'], ['Manjunath Reddy', 49, 'Male', 'AB+'],
  ['Divya Rao', 29, 'Female', 'A-'], ['Suresh Kamath', 55, 'Male', 'B+'], ['Pooja Nayak', 23, 'Female', 'O+'], ['Joseph Dsouza', 67, 'Male', 'A+'],
];
const PRICES = [['Consultation', 300], ['Scaling and cleaning', 800], ['Tooth filling', 1200], ['Root canal', 4500], ['Tooth extraction', 1000], ['Dental X-ray', 250], ['Crown (ceramic)', 6000], ['Child check-up', 250]];
const VISITS = [
  ['Consultation', ['Consultation'], 'Sensitive tooth, upper right', 'Use a sensitivity toothpaste. Avoid very cold drinks.'],
  ['Cleaning', ['Scaling and cleaning'], 'Mild gum inflammation', 'Floss daily. Warm salt water rinse for 3 days.'],
  ['Cavity Filling', ['Dental X-ray', 'Tooth filling'], 'Cavity in lower left molar', 'Do not chew on that side for 24 hours.'],
  ['Root Canal', ['Consultation', 'Root canal'], 'Deep decay with nerve involvement', 'Crown needed after healing.'],
  ['Tooth Extraction', ['Dental X-ray', 'Tooth extraction'], 'Impacted wisdom tooth', 'Soft food for 2 days. No smoking.'],
  ['General Checkup', ['Consultation'], 'Healthy teeth and gums', 'Next check-up in 6 months.'],
];

// A small one-page PDF, so the Reports screen has something real to open.
const samplePdf = (lines) => {
  const text = lines.map((l, i) => `BT /F1 ${i ? 12 : 18} Tf 60 ${770 - i * 26} Td (${l.replace(/[()\\]/g, '\\$&')}) Tj ET`).join('\n');
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
  let out = '%PDF-1.4\n';
  const offsets = objects.map((o, i) => { const at = out.length; out += `${i + 1} 0 obj\n${o}\nendobj\n`; return at; });
  const start = out.length;
  out += `xref\n0 6\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}trailer << /Size 6 /Root 1 0 R >>\nstartxref\n${start}\n%%EOF`;
  return Buffer.from(out, 'latin1');
};

const loadDemoData = async () => {
  if (!demoPassword()) throw new HttpError(403, 'Demo data can be loaded only while the demo logins are switched on');
  const db = await pool.getConnection();
  try {
    const [[{ ok }]] = await db.query("SELECT GET_LOCK('aradhya_demo_data', 1) AS ok");
    if (!ok) throw new HttpError(409, 'Demo data is already being loaded');
    await db.beginTransaction();

    const [logins] = await db.query("SELECT userId FROM user_credentials WHERE role = 'patient' AND isDemo = 1");
    const demoPatient = logins[0]?.userId;
    if (!demoPatient) throw new HttpError(409, 'The demo patient login is missing. Restart the server and try again.');
    const [[demoDoctor]] = await db.query("SELECT userId FROM user_credentials WHERE role = 'doctor' AND isDemo = 1");
    const [allDoctors] = await db.query('SELECT * FROM doctors ORDER BY name');
    if (!allDoctors.length) throw new HttpError(409, 'Add a doctor first');
    const main = allDoctors.find((d) => d.id === demoDoctor?.userId) || allDoctors[0];
    const doctors = [main, ...allDoctors.filter((d) => d.id !== main.id)];

    for (const table of CLEARED) await db.query(`DELETE FROM ${table}`);
    await db.query("DELETE FROM user_credentials WHERE role = 'patient' AND isDemo = 0");
    await db.query('DELETE FROM patients WHERE id <> ?', [demoPatient]);

    const now = new Date();
    const day = today();
    const at = (date, utcHour = 12) => new Date(`${date}T${String(utcHour).padStart(2, '0')}:00:00Z`);
    const ago = (minutes) => new Date(now.getTime() - minutes * 60000);
    const closed = (await getSettings()).closedDays.split(',');
    const openDay = (date) => { let d = date; for (let i = 0; i < 7 && closed.includes(String(new Date(`${d}T00:00:00Z`).getUTCDay())); i += 1) d = addDays(d, -1); return d; };

    // Prices: only the ones that are missing, so the clinic's own list is kept.
    for (const [name, price] of PRICES) await db.query('INSERT IGNORE INTO services (name, price) VALUES (?, ?)', [name, price]);
    const [listed] = await db.query('SELECT name, price FROM services');
    const priceOf = new Map(listed.map((s) => [s.name.toLowerCase(), Number(s.price)]));
    const item = (name) => ({ name, price: priceOf.get(name.toLowerCase()), quantity: 1 });

    const patients = [];
    for (const [i, [name, age, gender, bloodGroup]] of PEOPLE.entries()) {
      const registered = addDays(day, -(168 - i * 10));
      const p = { id: `AP${String(i + 1).padStart(2, '0')}`, name, age, gender, bloodGroup, phone: `00000 ${String(10001 + i * 111)}`,
        address: 'Davanagere (sample)', status: 'Active', registeredDate: registered, createdAt: at(registered), assignedDoctor: doctors[i % doctors.length].id, isSentinel: i === 7 ? 1 : 0 };
      await db.query('INSERT INTO patients SET ?', [p]);
      patients.push(p);
    }
    await db.query("UPDATE patients SET name = 'Demo Patient', phone = '00000 10000', age = 32, gender = 'Female', bloodGroup = 'O+', address = 'Davanagere (sample)', assignedDoctor = ? WHERE id = ?", [main.id, demoPatient]);
    const [[me]] = await db.query('SELECT * FROM patients WHERE id = ?', [demoPatient]);

    const addVisit = async (patient, doctor, date, timeSlot, type, extra = {}) => {
      const id = await getNextId('appointment_id', 'AHM', db);
      await db.query('INSERT INTO appointments SET ?', [{ id, patientId: patient.id, patientName: patient.name, patientPhone: patient.phone, doctorId: doctor.id, doctorName: doctor.name,
        date, timeSlot, time: timeSlot.split(' - ')[0], treatmentType: type, status: 'Scheduled', ...extra }]);
      return id;
    };
    const [medicines] = await db.query('SELECT id, name, price FROM medicines WHERE expiry IS NULL OR expiry >= ? ORDER BY name', [day]);
    let rxNumber = Date.now();
    const addPrescription = async (patient, doctor, date, [, , diagnosis, advice], pick, extra = {}) => {
      const chosen = medicines.length ? [medicines[pick % medicines.length]] : [];
      const list = chosen.map((m) => ({ id: m.id, name: m.name, dosage: '1-0-1', duration: '5 days', quantity: 10, price: Number(m.price) }));
      rxNumber += 1;
      await db.query('INSERT INTO prescriptions SET ?', [{ id: `RX${rxNumber}`, patientId: patient.id, patientName: patient.name, doctorId: doctor.id, doctorName: doctor.name, date,
        medicines: JSON.stringify(list), totalAmount: list.reduce((n, m) => n + m.price * m.quantity, 0), diagnosis, treatmentPlan: advice, status: list.length ? 'Dispensed' : 'No Medicines', createdAt: at(date), ...extra }]);
    };
    const addBill = async (patient, date, names, { paid = 'all', method = 'Cash', refund, when = at(date) } = {}) => {
      const items = names.map(item);
      const amount = items.reduce((n, x) => n + x.price, 0);
      const id = await createInvoice(db, { patientId: patient.id, description: names.join(', '), amount, items, createdBy: 'Front Desk' });
      const taken = paid === 'all' ? amount : paid;
      const pay = (sum, by) => db.query('INSERT INTO payments (invoiceId, amount, method, receivedBy, date, at) VALUES (?, ?, ?, ?, ?, ?)', [id, sum, method, by, date, when]);
      if (taken) await pay(taken, 'Front Desk');
      if (refund) await pay(-taken, 'Hospital Admin');
      await db.query('UPDATE invoices SET ? WHERE id = ?', [{ date, createdAt: when, paidAmount: taken, paymentMethod: taken ? method : null, status: refund ? 'Refunded' : taken >= amount ? 'Paid' : 'Pending',
        paidAt: taken >= amount ? when : null, ...(refund ? { refundReason: refund, refundedBy: 'Hospital Admin', refundedAt: when } : {}) }, id]);
    };

    // Six months of past visits.
    const methods = ['Cash', 'UPI', 'UPI', 'Card'];
    const lastVisit = new Map();
    for (let n = 0; n < 48; n += 1) {
      const date = openDay(addDays(day, -Math.round(3 + (47 - n) * 3.4)));
      const patient = n % 12 === 5 ? me : patients[(n * 5) % patients.length];
      if (patient.registeredDate > date && patient.id !== demoPatient) continue;
      const doctor = doctors[n % doctors.length];
      const slots = slotsForDoctor(doctor);
      if (!slots.length) continue;
      const visit = VISITS[n % VISITS.length];
      const status = n % 13 === 6 ? 'Cancelled' : n % 17 === 9 ? 'No Show' : 'Completed';
      const done = status === 'Completed' ? { tokenNumber: 1 + (n % 9), checkedInAt: at(date, 11), startedAt: at(date, 11), completedAt: new Date(at(date, 11).getTime() + (12 + (n % 4) * 6) * 60000) } : {};
      await addVisit(patient, doctor, date, slots[n % slots.length], visit[0], { status, createdAt: at(addDays(date, -2)), ...done });
      if (status !== 'Completed') continue;
      lastVisit.set(patient.id, date);
      await addPrescription(patient, doctor, date, visit, n);
      await addBill(patient, date, visit[1], { method: methods[n % 4], ...(n === 40 ? { refund: 'Charged twice by mistake' } : {}) });
    }
    for (const [id, date] of lastVisit) await db.query('UPDATE patients SET lastVisit = ? WHERE id = ?', [date, id]);

    // Today: some done, one with the doctor, some waiting, some still to come.
    let token = 0;
    const plans = [
      [main, [['Completed', 0], ['Completed', 1], ['In Progress', 2], ['Waiting', 3], ['Walk-in', 4], ['Scheduled', 5], ['Scheduled', 6], ['Scheduled', 7]]],
      ...(doctors[1] ? [[doctors[1], [['Completed', 8], ['Waiting', 9], ['Scheduled', 10], ['Scheduled', 11]]]] : []),
    ];
    for (const [doctor, plan] of plans) {
      const slots = slotsForDoctor(doctor);
      const later = slots.filter((s) => slotStart(s) > nowMinutes());
      const started = plan.filter(([s]) => !['Scheduled', 'Walk-in'].includes(s)).length;
      const booked = plan.filter(([s]) => s === 'Scheduled').length;
      // Times still to come when there are any, otherwise the last times of the day.
      const ahead = (later.length >= booked ? later : slots).slice(later.length >= booked ? 0 : -booked);
      const before = slots.filter((s) => !ahead.slice(0, booked).includes(s)).slice(0, started);
      for (const [state, who] of plan) {
        const walkIn = state === 'Walk-in';
        const status = walkIn ? 'Waiting' : state;
        const slot = walkIn ? 'Walk-in' : (status === 'Scheduled' ? ahead : before).shift();
        if (!slot) continue;
        const patient = patients[who];
        const visit = VISITS[who % VISITS.length];
        const back = { Completed: 80 - who * 4, 'In Progress': 35, Waiting: 20 }[status];
        const arrived = status === 'Scheduled' ? {} : { tokenNumber: token += 1, checkedInAt: ago(back + 10) };
        const times = status === 'Completed' ? { startedAt: ago(back), completedAt: ago(back - 18) } : status === 'In Progress' ? { startedAt: ago(8), calledAt: ago(9) } : {};
        const id = await addVisit(patient, doctor, day, slot, visit[0], { status, notes: visit[2], createdAt: ago(1500), ...arrived, ...times });
        if (status !== 'Scheduled') {
          await db.query('INSERT INTO vitals SET ?', [{ appointmentId: id, patientId: patient.id, systolic: 116 + who * 4, diastolic: 76 + who, pulse: 72 + who, temperature: 98.4, weight: patient.age < 15 ? 34 : 60 + who, spo2: 98, recordedBy: 'Front Desk', date: day }]);
        }
        if (status === 'Completed') {
          await addPrescription(patient, doctor, day, visit, who, { createdAt: ago(back - 18), status: who === 1 ? 'Pending' : 'Dispensed', followUpDate: addDays(day, 7) });
          await addBill(patient, day, visit[1], { method: who ? 'UPI' : 'Cash', when: ago(back - 20) });
        }
      }
    }

    // Coming days
    for (let n = 0; n < 10; n += 1) {
      const date = addDays(day, 1 + n);
      if (closed.includes(String(new Date(`${date}T00:00:00Z`).getUTCDay()))) continue;
      const doctor = doctors[n % doctors.length];
      const slots = slotsForDoctor(doctor);
      if (slots.length) await addVisit(n === 2 || n === 3 ? me : patients[(n + 12) % patients.length], doctor, date, slots[(n * 2) % slots.length], VISITS[(n + 1) % VISITS.length][0]);
    }

    // Bills still open, follow-ups due, history, a file, messages and a holiday
    await addBill(patients[3], openDay(addDays(day, -2)), ['Consultation', 'Root canal'], { paid: 2000, method: 'UPI' });
    await addBill(patients[12], openDay(addDays(day, -1)), ['Scaling and cleaning'], { paid: 0 });
    await addBill(me, openDay(addDays(day, -4)), ['Crown (ceramic)'], { paid: 3000, method: 'Card' });
    for (const [who, due] of [[13, -2], [14, 0], [15, 3]]) await addPrescription(patients[who], main, openDay(addDays(day, -3)), VISITS[3], who, { followUpDate: addDays(day, due) });
    await addPrescription(me, main, openDay(addDays(day, -4)), VISITS[3], 2, { followUpDate: addDays(day, 10) });
    for (const [p, condition, notes] of [[patients[7], 'Penicillin allergy', 'Rash after Amoxicillin'], [patients[1], 'High blood pressure', 'On daily medicine'], [patients[8], 'Diabetes', 'Check sugar before extraction'], [me, 'Dust allergy', 'Mild']]) {
      await db.query('INSERT INTO medical_history (patientId, condition_name, notes, date) VALUES (?, ?, ?, ?)', [p.id, condition, notes, addDays(day, -60)]);
    }
    for (const [p, tooth, status, treatment] of [[me, '16', 'rct', 'Root canal done'], [patients[2], '36', 'cavity', 'Filling planned']]) {
      await db.query('INSERT INTO dental_chart (patientId, toothId, status, treatment) VALUES (?, ?, ?, ?)', [p.id, tooth, status, treatment]);
    }
    for (const p of [me, patients[2]]) {
      const pdf = samplePdf(['Blood test report (sample)', `Patient: ${p.name} (${p.id})`, 'Haemoglobin: 13.2 g/dL', 'Blood sugar (random): 104 mg/dL', 'Clotting time: normal', '', 'Sample document for demonstration. Not a real report.']);
      await db.query('INSERT INTO patient_files (patientId, title, category, mime, size, data, uploadedBy, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [p.id, 'Blood test (sample)', 'Lab report', 'application/pdf', pdf.length, pdf, 'Front Desk', addDays(day, -4)]);
    }
    await db.query('INSERT INTO contact_messages (name, phone, subject, message, isHandled) VALUES ?', [[
      ['Nandini S', '00000 20001', 'Braces', 'Do you treat children aged 11 for braces? What is the first step?', 0],
      ['Harish K', '00000 20002', 'Timing', 'Are you open on Saturday evening?', 1]]]);
    await db.query('INSERT INTO closures (doctorId, fromDate, toDate, reason) VALUES (?, ?, ?, ?)', [doctors[1]?.id || main.id, addDays(day, 12), addDays(day, 13), 'Conference']);
    await db.query('INSERT INTO notifications (type, title, message, fromUser, toUser, targetRole, priority) VALUES ?', [[
      ['warning', 'Patient arrived', `${patients[3].name} has arrived and is waiting for you.`, 'Front Desk', main.id, 'doctor', 'urgent'],
      ['success', 'New prescription', `${patients[1].name}: 1 medicine(s) to prepare.`, main.name, 'all', 'pharmacist', 'urgent'],
      ['info', 'New website message', 'Nandini S: Braces', 'Website', 'all', 'staff', 'normal']]]);

    await db.commit();
    const [[counts]] = await db.query('SELECT (SELECT COUNT(*) FROM patients) AS patients, (SELECT COUNT(*) FROM appointments) AS appointments, (SELECT COUNT(*) FROM invoices) AS bills');
    return counts;
  } catch (error) {
    await db.rollback();
    throw error;
  } finally {
    await db.query("SELECT RELEASE_LOCK('aradhya_demo_data')").catch(() => {});
    db.release();
  }
};

module.exports = { loadDemoData };
