const nodemailer = require('nodemailer');
const dotenv = require('dotenv');

dotenv.config();
const { getSettings } = require('./services/settingsService');

// Names and messages come from public forms, so they are escaped before going into an email.
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const line = (value) => String(value ?? '').replace(/[\r\n]+/g, ' ');
const safe = (obj) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, typeof v === 'string' ? esc(v) : v]));
const ready = () => Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);

const smtpHost = process.env.SMTP_HOST || 'smtp.hostinger.com';
const smtpPort = parseInt(process.env.SMTP_PORT || '465', 10);
const smtpSecure = process.env.SMTP_SECURE
  ? process.env.SMTP_SECURE === 'true'
  : smtpPort === 465;

const getTransportConfig = (port, secure) => ({
  host: smtpHost,
  port,
  secure,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: { minVersion: 'TLSv1.2' },
  connectionTimeout: parseInt(process.env.SMTP_CONNECTION_TIMEOUT || '15000', 10),
  greetingTimeout: parseInt(process.env.SMTP_GREETING_TIMEOUT || '15000', 10),
  socketTimeout: parseInt(process.env.SMTP_SOCKET_TIMEOUT || '20000', 10),
});

const transportConfigs = [getTransportConfig(smtpPort, smtpSecure)];
if (smtpPort === 465 && smtpSecure) {
  transportConfigs.push(getTransportConfig(587, false));
} else if (smtpPort === 587 && !smtpSecure) {
  transportConfigs.push(getTransportConfig(465, true));
}
const transporters = transportConfigs.map((c) => nodemailer.createTransport(c));

const verifyOnStartup = process.env.SMTP_VERIFY_ON_STARTUP === 'true';
if (verifyOnStartup && process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporters[0].verify((error) => {
    if (error) console.error('smtp.error: transport verification failed:', error.message);
    else console.log(`smtp.status: ready (${smtpHost}:${smtpPort}, secure=${smtpSecure})`);
  });
}

const sendWithFallback = async (mailOptions) => {
  let lastError = null;
  for (let i = 0; i < transporters.length; i += 1) {
    try {
      const info = await transporters[i].sendMail(mailOptions);
      if (i > 0) console.warn(`smtp.warn: mail sent via fallback transporter`);
      return info;
    } catch (error) {
      lastError = error;
      const cfg = transportConfigs[i];
      console.error(`smtp.error: send failed via ${cfg.host}:${cfg.port}:`, error.message);
    }
  }
  throw lastError || new Error('SMTP send failed');
};

const formatDisplayDate = (dateValue) => {
  try {
    const parsed = new Date(dateValue);
    return parsed.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  } catch {
    return dateValue;
  }
};

// ─── Shared Email Base Template ──────────────────────────────────────────────
const baseTemplate = ({ clinic, headerColor, headerIcon, badgeColor, badgeText, title, body, footer }) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Aradhya Hospital Management</title>
</head>
<body style="margin:0;padding:0;background:#f0f4f8;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f4f8;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,0.1);max-width:600px;width:100%;">
          <!-- Header -->
          <tr>
            <td style="background:${headerColor};padding:36px 40px;text-align:center;">
              <div style="font-size:48px;margin-bottom:12px;">${headerIcon}</div>
              <h1 style="color:#ffffff;margin:0;font-size:26px;font-weight:800;letter-spacing:-0.5px;">${clinic.clinicName}</h1>
              <p style="color:rgba(255,255,255,0.8);margin:6px 0 0;font-size:13px;letter-spacing:0.5px;">YOUR SMILE, OUR PRIORITY</p>
            </td>
          </tr>
          <!-- Badge -->
          <tr>
            <td style="padding:28px 40px 0;text-align:center;">
              <span style="display:inline-block;padding:6px 18px;border-radius:999px;background:${badgeColor.bg};color:${badgeColor.text};font-size:11px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;">${badgeText}</span>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:24px 40px 32px;">
              ${body}
            </td>
          </tr>
          <!-- Divider -->
          <tr>
            <td style="padding:0 40px;"><hr style="border:0;border-top:1px solid #e8ecf0;margin:0;" /></td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding:24px 40px 32px;text-align:center;">
              <p style="font-size:12px;color:#8896a7;margin:0 0 6px;">${esc(clinic.clinicName)} · ${esc(clinic.address)}</p>
              <p style="font-size:12px;color:#8896a7;margin:0 0 6px;">📞 ${esc(clinic.phone)} · 📧 ${esc(clinic.email)}</p>
              <p style="font-size:11px;color:#aab4be;margin:16px 0 0;">${footer}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

const appointmentTable = ({ doctorName, niceDate, timeSlot, treatmentType, appointmentId }) => `
  <table style="width:100%;border-collapse:collapse;margin:20px 0;border-radius:12px;overflow:hidden;border:1px solid #e8ecf0;">
    ${appointmentId ? `<tr style="background:#f8fafc;"><td style="padding:14px 18px;font-size:13px;font-weight:700;color:#64748b;width:40%;">Appointment ID</td><td style="padding:14px 18px;font-size:13px;color:#1e293b;font-weight:600;">#${appointmentId}</td></tr>` : ''}
    <tr style="background:#ffffff;"><td style="padding:14px 18px;font-size:13px;font-weight:700;color:#64748b;border-top:1px solid #f1f5f9;">🩺 Doctor</td><td style="padding:14px 18px;font-size:13px;color:#1e293b;">${doctorName}</td></tr>
    <tr style="background:#f8fafc;"><td style="padding:14px 18px;font-size:13px;font-weight:700;color:#64748b;">📅 Date</td><td style="padding:14px 18px;font-size:13px;color:#1e293b;">${niceDate}</td></tr>
    <tr style="background:#ffffff;"><td style="padding:14px 18px;font-size:13px;font-weight:700;color:#64748b;border-top:1px solid #f1f5f9;">⏰ Time</td><td style="padding:14px 18px;font-size:13px;color:#1e293b;">${timeSlot}</td></tr>
    <tr style="background:#f8fafc;"><td style="padding:14px 18px;font-size:13px;font-weight:700;color:#64748b;border-top:1px solid #f1f5f9;">🦷 Treatment</td><td style="padding:14px 18px;font-size:13px;color:#1e293b;">${treatmentType}</td></tr>
  </table>
`;

// ─── Confirmation Email ───────────────────────────────────────────────────────
const sendConfirmationEmail = async (appointment) => {
  const clinic = await getSettings();
  if (!ready() || clinic.emailConfirmations !== '1') return;
  const { patientName, patientEmail, doctorName, date, timeSlot, treatmentType, id } = safe(appointment);
  if (!patientEmail) { console.warn('Confirmation email skipped: no patientEmail'); return; }

  const niceDate = formatDisplayDate(date);

  const body = `
    <h2 style="margin:20px 0 6px;font-size:22px;font-weight:800;color:#0f172a;">Hello, ${patientName}! 👋</h2>
    <p style="margin:0 0 20px;color:#475569;font-size:14px;line-height:1.7;">
      Great news! Your dental appointment at <strong>${clinic.clinicName}</strong> has been confirmed. 
      We're looking forward to welcoming you.
    </p>
    ${appointmentTable({ doctorName, niceDate, timeSlot, treatmentType, appointmentId: id })}
    <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:16px 20px;margin:20px 0;">
      <p style="margin:0;font-size:13px;color:#15803d;font-weight:600;">✅ Important Reminders</p>
      <ul style="margin:8px 0 0;padding-left:18px;color:#166534;font-size:13px;line-height:1.8;">
        <li>Please arrive <strong>10 minutes</strong> before your scheduled time</li>
        <li>Bring any previous dental X-rays or reports</li>
        <li>Inform us of any medications you're currently taking</li>
      </ul>
    </div>
    <p style="font-size:13px;color:#64748b;line-height:1.7;margin:16px 0 0;">
      Need to reschedule? Call us at <strong>${clinic.phone}</strong> or reply to this email at least 24 hours in advance.
    </p>
  `;

  const html = baseTemplate({
    clinic,
    headerColor: 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)',
    headerIcon: '🏥',
    badgeColor: { bg: '#dcfce7', text: '#15803d' },
    badgeText: 'Appointment Confirmed',
    title: 'Appointment Confirmed',
    body,
    footer: `© ${new Date().getFullYear()} ${clinic.clinicName}. This email was sent because you booked an appointment with us.`,
  });

  const mailOptions = {
    from: process.env.SMTP_FROM || `"${clinic.clinicName}" <${process.env.SMTP_USER}>`,
    to: appointment.patientEmail,
    subject: line(`✅ Appointment Confirmed — ${niceDate} at ${timeSlot}`),
    text: `Hello ${patientName}, your appointment is confirmed.\nDoctor: ${doctorName}\nDate: ${niceDate}\nTime: ${timeSlot}\nTreatment: ${treatmentType}\n\nPlease arrive 10 minutes early.\n\n${clinic.clinicName} - ${clinic.phone}`,
    html,
  };

  try {
    const info = await sendWithFallback(mailOptions);
    console.log('smtp.status: Confirmation email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('smtp.error: failed to send confirmation email:', error.message);
    throw error;
  }
};

// ─── Moved / cancelled ───────────────────────────────────────────────────────
const sendChangeEmail = async (appointment, change) => {
  const clinic = await getSettings();
  if (!ready() || clinic.emailConfirmations !== '1' || !appointment.patientEmail) return;
  const { patientName, doctorName, date, timeSlot, treatmentType, id } = safe(appointment);
  const niceDate = formatDisplayDate(date);
  const moved = change === 'moved';
  const sentence = moved ? 'Your appointment has been moved. The new time is below.' : 'Your appointment below has been cancelled.';
  const ask = `${moved ? 'If this time does not suit you' : 'To book another time'}, call us at ${clinic.phone}.`;
  await sendWithFallback({
    from: process.env.SMTP_FROM || `"${clinic.clinicName}" <${process.env.SMTP_USER}>`,
    to: appointment.patientEmail,
    subject: line(`Appointment ${change}: ${niceDate} at ${timeSlot}`),
    text: `Hello ${appointment.patientName},\n\n${sentence}\n\nDoctor: ${appointment.doctorName}\nDate: ${niceDate}\nTime: ${timeSlot}\nBooking ID: ${id}\n\n${ask}\n\n${clinic.clinicName}`,
    html: baseTemplate({
      clinic,
      headerColor: moved ? 'linear-gradient(135deg, #b45309 0%, #92400e 100%)' : 'linear-gradient(135deg, #b91c1c 0%, #991b1b 100%)',
      headerIcon: '🏥',
      badgeColor: moved ? { bg: '#fef3c7', text: '#92400e' } : { bg: '#fee2e2', text: '#991b1b' },
      badgeText: `Appointment ${change}`,
      title: `Appointment ${change}`,
      body: `<h2 style="margin:20px 0 6px;font-size:22px;color:#0f172a;">Hello, ${patientName}</h2>
        <p style="color:#475569;font-size:14px;line-height:1.7;">${sentence}</p>
        ${appointmentTable({ doctorName, niceDate, timeSlot, treatmentType, appointmentId: id })}
        <p style="color:#475569;font-size:14px;line-height:1.7;">${esc(ask)}</p>`,
      footer: `© ${new Date().getFullYear()} ${esc(clinic.clinicName)}`,
    }),
  });
};

// ─── Clinic Staff Notification Email ─────────────────────────────────────────
const sendClinicNotificationEmail = async (appointment) => {
  const clinic = await getSettings();
  if (!ready() || clinic.emailClinicAlerts !== '1') return;

  const { id, patientName, patientEmail, patientPhone, doctorName, date, timeSlot, treatmentType } = safe(appointment);
  const niceDate = formatDisplayDate(date);
  const toEmail = process.env.CLINIC_NOTIFY_EMAIL || process.env.SMTP_USER;

  const body = `
    <h2 style="margin:20px 0 6px;font-size:20px;font-weight:800;color:#0f172a;">New Appointment Booking 📋</h2>
    <p style="margin:0 0 16px;color:#475569;font-size:14px;line-height:1.7;">
      A new appointment has been booked through the online portal. Please review the details below.
    </p>
    <table style="width:100%;border-collapse:collapse;margin:0 0 20px;border-radius:12px;overflow:hidden;border:1px solid #e8ecf0;">
      <tr style="background:#f8fafc;"><td style="padding:12px 18px;font-size:13px;font-weight:700;color:#64748b;width:40%;">Booking ID</td><td style="padding:12px 18px;font-size:13px;font-weight:600;color:#2563eb;">#${id}</td></tr>
      <tr style="background:#fff;"><td style="padding:12px 18px;font-size:13px;font-weight:700;color:#64748b;border-top:1px solid #f1f5f9;">Patient Name</td><td style="padding:12px 18px;font-size:13px;color:#1e293b;">${patientName}</td></tr>
      <tr style="background:#f8fafc;"><td style="padding:12px 18px;font-size:13px;font-weight:700;color:#64748b;border-top:1px solid #f1f5f9;">Contact</td><td style="padding:12px 18px;font-size:13px;color:#1e293b;">${patientPhone || 'N/A'} · ${patientEmail || 'N/A'}</td></tr>
      <tr style="background:#fff;"><td style="padding:12px 18px;font-size:13px;font-weight:700;color:#64748b;border-top:1px solid #f1f5f9;">🩺 Doctor</td><td style="padding:12px 18px;font-size:13px;color:#1e293b;">${doctorName}</td></tr>
      <tr style="background:#f8fafc;"><td style="padding:12px 18px;font-size:13px;font-weight:700;color:#64748b;border-top:1px solid #f1f5f9;">📅 Date</td><td style="padding:12px 18px;font-size:13px;color:#1e293b;">${niceDate}</td></tr>
      <tr style="background:#fff;"><td style="padding:12px 18px;font-size:13px;font-weight:700;color:#64748b;border-top:1px solid #f1f5f9;">⏰ Time</td><td style="padding:12px 18px;font-size:13px;color:#1e293b;">${timeSlot}</td></tr>
      <tr style="background:#f8fafc;"><td style="padding:12px 18px;font-size:13px;font-weight:700;color:#64748b;border-top:1px solid #f1f5f9;">🦷 Treatment</td><td style="padding:12px 18px;font-size:13px;color:#1e293b;">${treatmentType}</td></tr>
    </table>
    <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:14px 18px;">
      <p style="margin:0;font-size:13px;color:#1e3a8a;">ℹ️ Log into the <strong>Staff Portal</strong> to view and manage this appointment.</p>
    </div>
  `;

  const html = baseTemplate({
    clinic,
    headerColor: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
    headerIcon: '📌',
    badgeColor: { bg: '#eff6ff', text: '#1d4ed8' },
    badgeText: 'New Booking Alert',
    title: 'New Appointment',
    body,
    footer: `This is an automated notification from the Aradhya Hospital Management. Do not reply to this email.`,
  });

  try {
    await sendWithFallback({
      from: process.env.SMTP_FROM || `"Aradhya Hospital Management" <${process.env.SMTP_USER}>`,
      to: toEmail,
      subject: line(`📌 New Booking #${id} — ${patientName} with ${doctorName} on ${niceDate}`),
      text: `New booking: ID: ${id}\nPatient: ${patientName}\nPhone: ${patientPhone || '-'}\nEmail: ${patientEmail || '-'}\nDoctor: ${doctorName}\nDate: ${niceDate}\nTime: ${timeSlot}\nTreatment: ${treatmentType}`,
      html,
    });
  } catch (error) {
    console.error('smtp.error: failed to send clinic notification:', error.message);
  }
};

// ─── 1-Hour Slot Reminder Email ──────────────────────────────────────────────
const sendOneHourReminderEmail = async (appointment) => {
  const clinic = await getSettings();
  if (!ready()) return false;

  const { patientName, patientEmail, timeSlot } = safe(appointment);
  
  const body = `
    <h2 style="margin:20px 0 6px;font-size:22px;font-weight:800;color:#0f172a;">Quick Reminder: Your Slot is Soon! 🚨</h2>
    <p style="margin:0 0 20px;color:#475569;font-size:16px;line-height:1.7;font-weight:600;">
      Hello ${patientName}, the slot booked for <strong>${timeSlot}</strong> is scheduled in 1 hour. 
      Please be in the clinic as soon as possible.
    </p>
    <div style="background:#f1f5f9;border-radius:12px;padding:16px 20px;margin:20px 0;border-left:4px solid #3b82f6;">
      <p style="margin:0;font-size:13px;color:#1e293b;font-weight:600;">📍 Clinic Address</p>
      <p style="margin:4px 0 0;font-size:13px;color:#475569;">${esc(clinic.clinicName)} · ${esc(clinic.address)}</p>
    </div>
    <p style="font-size:13px;color:#64748b;line-height:1.7;margin:16px 0 0;">
      If you're already on your way, safely navigate to the clinic. See you shortly!
    </p>
  `;

  const html = baseTemplate({
    clinic,
    headerColor: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
    headerIcon: '🏥',
    badgeColor: { bg: '#eff6ff', text: '#1d4ed8' },
    badgeText: 'Priority Reminder',
    title: 'Appointment Soon',
    body,
    footer: `© ${new Date().getFullYear()} ${clinic.clinicName}. Automated 1-hour prior reminder.`,
  });

  const mailOptions = {
    from: process.env.SMTP_FROM || `"${clinic.clinicName}" <${process.env.SMTP_USER}>`,
    to: appointment.patientEmail,
    subject: line(`🚨 Urgent: Your Slot at ${timeSlot} — ${clinic.clinicName}`),
    text: `Hello ${patientName}, the slot booked for ${timeSlot} is scheduled in 1 hour. Please be in the clinic as soon as possible.\n\nAddress: ${clinic.address}`,
    html,
  };

  try {
    const info = await sendWithFallback(mailOptions);
    console.log('smtp.status: 1-hour reminder email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('smtp.error: failed to send 1-hour reminder email:', error.message);
  }
};

// ─── Website contact form ────────────────────────────────────────────────────
const sendContactEmail = async (entry) => {
  const clinic = await getSettings();
  if (!ready() || clinic.emailClinicAlerts !== '1') return;
  await sendWithFallback({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: process.env.CLINIC_NOTIFY_EMAIL || process.env.SMTP_USER,
    subject: line(`Website message from ${entry.name}${entry.subject ? `: ${entry.subject}` : ''}`),
    text: `Name: ${entry.name}\nPhone: ${entry.phone || '-'}\nEmail: ${entry.email || '-'}\n\n${entry.message}`,
  });
};

module.exports = {
  sendChangeEmail,
  sendContactEmail, 
  sendConfirmationEmail, 
  sendClinicNotificationEmail,
  sendOneHourReminderEmail 
};
