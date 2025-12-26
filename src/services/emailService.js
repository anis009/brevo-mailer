const nodemailer = require("nodemailer");
const config = require("../config/env");

class EmailService {
  constructor() {
    this.transporter = null;
  }

  createTransporter() {
    const { host, port, user, pass } = config.smtp;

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

  async sendEmail({ to, subject, text, html }) {
    if (!this.transporter) {
      this.transporter = this.createTransporter();
    }

    const { from, fromName } = config.email;

    if (!from) {
      throw new Error("FROM_EMAIL missing in .env");
    }

    return this.transporter.sendMail({
      from: `${fromName} <${from}>`,
      to,
      subject,
      text,
      html,
    });
  }
}

module.exports = new EmailService();
