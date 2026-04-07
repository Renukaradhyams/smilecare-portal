const nodemailer = require('nodemailer');
const dotenv = require('dotenv');

dotenv.config();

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
  tls: {
    minVersion: 'TLSv1.2',
  },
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

const transporters = transportConfigs.map((config) => nodemailer.createTransport(config));

const verifyOnStartup = process.env.SMTP_VERIFY_ON_STARTUP === 'true';
if (verifyOnStartup && process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporters[0].verify((error) => {
    if (error) {
      console.error('smtp.error: transport verification failed:', error.message);
    } else {
      console.log(`smtp.status: ready (${smtpHost}:${smtpPort}, secure=${smtpSecure})`);
    }
  });
}

const sendWithFallback = async (mailOptions) => {
  let lastError = null;

  for (let i = 0; i < transporters.length; i += 1) {
    try {
      const info = await transporters[i].sendMail(mailOptions);
      if (i > 0) {
        const fallbackCfg = transportConfigs[i];
        console.warn(`smtp.warn: mail sent using fallback transporter ${fallbackCfg.host}:${fallbackCfg.port} secure=${fallbackCfg.secure}`);
      }
      return info;
    } catch (error) {
      lastError = error;
      const cfg = transportConfigs[i];
      console.error(`smtp.error: send failed via ${cfg.host}:${cfg.port} secure=${cfg.secure}:`, error.message);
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

const sendConfirmationEmail = async (appointment) => {
  if (!process.env.SMTP_USER) {
    console.warn('SMTP_USER not configured. Skipping email.');
    return;
  }
  if (!process.env.SMTP_PASS) {
    console.warn('SMTP_PASS not configured. Skipping email.');
    return;
  }

  const { patientName, patientEmail, doctorName, date, timeSlot, treatmentType } = appointment;
  if (!patientEmail) {
    console.warn('Confirmation email skipped: patientEmail is missing.');
    return;
  }

  const niceDate = formatDisplayDate(date);

  const mailOptions = {
    from: process.env.SMTP_FROM || `"SmileCare Portal" <${process.env.SMTP_USER}>`,
    to: patientEmail,
    subject: '✅ Appointment Confirmed | SmileCare Dental Clinic',
    text: `Hello ${patientName}, your appointment is confirmed.\nDoctor: ${doctorName}\nDate: ${niceDate}\nTime: ${timeSlot}\nTreatment: ${treatmentType}\n\nPlease arrive 10 minutes early.\n\nThanks,\nSmileCare`,
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 640px; margin: 0 auto; color: #111827; background: #f8fafc; border-radius: 16px; overflow: hidden; border: 1px solid #e5e7eb;">
        <div style="background: linear-gradient(135deg, #0ea5e9, #2563eb); padding: 28px 24px; text-align: center;">
          <h1 style="color: #fff; margin: 0; font-size: 28px;">SmileCare Dental Clinic</h1>
          <p style="margin: 8px 0 0; color: #e0f2fe; font-size: 14px;">Your smile, our priority</p>
        </div>
        <div style="padding: 28px 24px;">
          <div style="display:inline-block;padding:6px 12px;border-radius:999px;background:#dcfce7;color:#166534;font-size:12px;font-weight:700;letter-spacing:.03em;">APPOINTMENT CONFIRMED</div>
          <h2 style="margin:14px 0 8px; color: #0f172a;">Hello, ${patientName} 👋</h2>
          <p style="margin:0 0 18px;color:#334155;line-height:1.6;">
            Thank you for choosing SmileCare. Your appointment has been booked successfully.
          </p>
          <table style="width: 100%; border-collapse: collapse; margin-top: 8px; background:#fff; border-radius:12px; overflow:hidden; border:1px solid #e2e8f0;">
            <tr>
              <td style="padding: 12px; border-bottom: 1px solid #f1f5f9; font-weight: 600;">Doctor</td>
              <td style="padding: 12px; border-bottom: 1px solid #f1f5f9;">${doctorName}</td>
            </tr>
            <tr>
              <td style="padding: 12px; border-bottom: 1px solid #f1f5f9; font-weight: 600;">Date</td>
              <td style="padding: 12px; border-bottom: 1px solid #f1f5f9;">${niceDate}</td>
            </tr>
            <tr>
              <td style="padding: 12px; border-bottom: 1px solid #f1f5f9; font-weight: 600;">Time</td>
              <td style="padding: 12px; border-bottom: 1px solid #f1f5f9;">${timeSlot}</td>
            </tr>
            <tr>
              <td style="padding: 12px; font-weight: 600;">Treatment</td>
              <td style="padding: 12px;">${treatmentType}</td>
            </tr>
          </table>
          <p style="margin-top: 20px;color:#334155;line-height:1.6;">Please arrive 10 minutes before your scheduled time. For any changes, reply to this email or call us at <strong>+91 98765 43210</strong>.</p>
          <div style="margin-top: 22px; padding: 14px; background:#eff6ff; border:1px solid #dbeafe; border-radius:10px; color:#1e3a8a; font-size:13px;">
            Pro tip: Bring previous dental reports/X-rays if available.
          </div>
          <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 24px 0;">
          <p style="font-size: 12px; color: #64748b; text-align: center; margin:0;">
            SmileCare Dental Clinic · Mama's Joint Road, Davanagere · info@smilecare.in
          </p>
        </div>
      </div>
    `,
  };

  try {
    const info = await sendWithFallback(mailOptions);
    console.log('Message sent: %s', info.messageId);
    return info;
  } catch (error) {
    console.error('smtp.error: failed to send confirmation email:', error.message);
    throw error;
  }
};

const sendClinicNotificationEmail = async (appointment) => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return;

  const { id, patientName, patientEmail, patientPhone, doctorName, date, timeSlot, treatmentType } = appointment;
  const toEmail = process.env.SMTP_USER;
  const niceDate = formatDisplayDate(date);

  try {
    await sendWithFallback({
      from: process.env.SMTP_FROM || `"SmileCare Portal" <${process.env.SMTP_USER}>`,
      to: toEmail,
      subject: `📌 New Appointment Booked (${id})`,
      text: `New booking:\nID: ${id}\nPatient: ${patientName}\nEmail: ${patientEmail || '-'}\nPhone: ${patientPhone || '-'}\nDoctor: ${doctorName}\nDate: ${niceDate}\nTime: ${timeSlot}\nTreatment: ${treatmentType}`,
    });
  } catch (error) {
    console.error('smtp.error: failed to send clinic notification:', error.message);
  }
};

const sendReminderEmail = async (appointment) => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return;

  const { patientName, patientEmail, doctorName, date, timeSlot } = appointment;

  const mailOptions = {
    from: process.env.SMTP_FROM || `"SmileCare Portal" <${process.env.SMTP_USER}>`,
    to: patientEmail,
    subject: 'Appointment Reminder - SmileCare Dental Portal',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
        <div style="background-color: #f59e0b; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0;">Appointment Reminder</h1>
        </div>
        <div style="padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
          <h2 style="color: #f59e0b;">Hello, ${patientName}!</h2>
          <p>This is a friendly reminder for your upcoming dental appointment tomorrow:</p>
          <div style="background-color: #fffbeb; padding: 20px; border-left: 4px solid #f59e0b; border-radius: 4px; margin: 20px 0;">
            <p style="margin: 5px 0;"><strong>Doctor:</strong> ${doctorName}</p>
            <p style="margin: 5px 0;"><strong>Date:</strong> ${date}</p>
            <p style="margin: 5px 0;"><strong>Time:</strong> ${timeSlot}</p>
          </div>
          <p>We look forward to seeing you. If you cannot make it, please call us immediately at +91 98765 43210.</p>
          <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 30px 0;">
          <p style="font-size: 12px; color: #6b7280; text-align: center;">
            SmileCare Portal | Mama's Joint Road, Davanagere
          </p>
        </div>
      </div>
    `,
  };

  try {
    const info = await sendWithFallback(mailOptions);
    console.log('Reminder sent: %s', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending reminder email:', error.message);
  }
};

module.exports = { sendConfirmationEmail, sendReminderEmail, sendClinicNotificationEmail };
