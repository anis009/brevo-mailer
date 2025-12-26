require("dotenv").config();

const config = {
  // Server
  port: Number(process.env.PORT || 5000),

  // SMTP
  smtp: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },

  // Email
  email: {
    from: process.env.FROM_EMAIL,
    fromName: process.env.FROM_NAME || "Mailer",
  },

  // Rate limiting
  rateLimit: {
    windowMs: 60 * 1000, // 1 minute
    max: 30, // 30 requests per minute per IP
  },

  // Bulk email settings
  bulk: {
    concurrency: Number(process.env.BULK_CONCURRENCY || 2),
    intervalMs: Number(process.env.BULK_INTERVAL_MS || 700),
    maxRecipientsPerRequest: 1000,
  },
};

module.exports = config;
