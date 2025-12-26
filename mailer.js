const nodemailer = require("nodemailer");

function createTransporter() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    throw new Error("Missing SMTP env vars. Check .env");
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465, // true only for 465
    auth: { user, pass },
  });
}

async function sendEmail({ to, subject, text, html }) {
  const transporter = createTransporter();

  const fromEmail = process.env.FROM_EMAIL;
  const fromName = process.env.FROM_NAME || "Mailer";

  if (!fromEmail) throw new Error("FROM_EMAIL missing in .env");

  return transporter.sendMail({
    from: `${fromName} <${fromEmail}>`,
    to,
    subject,
    text,
    html,
  });
}

module.exports = { sendEmail };
