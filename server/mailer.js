const nodemailer = require('nodemailer');
const dotenv = require('dotenv');

dotenv.config();

const smtpPort = parseInt(process.env.SMTP_PORT || '465', 10);
const smtpSecure = process.env.SMTP_SECURE
  ? process.env.SMTP_SECURE === 'true'
  : smtpPort === 465;

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.hostinger.com',
  port: smtpPort,
  secure: smtpSecure,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: {
    minVersion: 'TLSv1.2',
  },
});

if (process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter.verify((error) => {
    if (error) {
      console.error('smtp.error: transport verification failed:', error.message);
    } else {
      console.log(`smtp.status: ready (${process.env.SMTP_HOST}:${smtpPort}, secure=${smtpSecure})`);
    }
  });
}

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

  const mailOptions = {
    from: process.env.SMTP_FROM || `"SmileCare Portal" <${process.env.SMTP_USER}>`,
    to: patientEmail,
    subject: 'Appointment Confirmed - SmileCare Dental Portal',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
        <div style="background-color: #0ea5e9; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0;">SmileCare Portal</h1>
        </div>
        <div style="padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
          <h2 style="color: #0ea5e9;">Hello, ${patientName}!</h2>
          <p>Your dental appointment has been successfully scheduled. Here are the details:</p>
          <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #f3f4f6; font-weight: bold;">Doctor:</td>
              <td style="padding: 10px; border-bottom: 1px solid #f3f4f6;">${doctorName}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #f3f4f6; font-weight: bold;">Date:</td>
              <td style="padding: 10px; border-bottom: 1px solid #f3f4f6;">${date}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #f3f4f6; font-weight: bold;">Time Slot:</td>
              <td style="padding: 10px; border-bottom: 1px solid #f3f4f6;">${timeSlot}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #f3f4f6; font-weight: bold;">Treatment:</td>
              <td style="padding: 10px; border-bottom: 1px solid #f3f4f6;">${treatmentType}</td>
            </tr>
          </table>
          <p style="margin-top: 30px;">Please arrive 10 minutes prior to your scheduled time. If you need to reschedule, please contact us at +91 98765 43210.</p>
          <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 30px 0;">
          <p style="font-size: 12px; color: #6b7280; text-align: center;">
            SmileCare Portal | Mama's Joint Road, Davanagere | info@smilecare.in
          </p>
        </div>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Message sent: %s', info.messageId);
    return info;
  } catch (error) {
    console.error('smtp.error: failed to send confirmation email:', error.message);
    throw error;
  }
};

const sendReminderEmail = async (appointment) => {
  if (!process.env.SMTP_USER) return;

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
    const info = await transporter.sendMail(mailOptions);
    console.log('Reminder sent: %s', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending reminder email:', error);
  }
};

module.exports = { sendConfirmationEmail, sendReminderEmail };
