const nodemailer = require('nodemailer');

/**
 * Send an email using SMTP credentials stored in environment variables.
 * Never hardcode email credentials in source files.
 */
const sendEmail = async ({ to, subject, text, html }) => {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    throw new Error('SMTP email service is not configured in environment variables.');
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465 || process.env.SMTP_SECURE === 'true',
    auth: {
      user,
      pass,
    },
  });

  const fromName = process.env.FROM_NAME || 'Online Blog CMS';
  const fromEmail = process.env.FROM_EMAIL || user;

  await transporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to,
    subject,
    text,
    html,
  });
};

module.exports = sendEmail;
