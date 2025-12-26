const validateSendEmail = (req, res, next) => {
  const { to, subject, text, html } = req.body;

  if (!to || !subject || (!text && !html)) {
    return res.status(400).json({
      message: "Required: to, subject, and (text or html)",
    });
  }

  next();
};

const validateBulkEmail = (req, res, next) => {
  const { recipients, subject, text, html } = req.body;
  const config = require("../config/env");

  if (!Array.isArray(recipients) || recipients.length === 0) {
    return res.status(400).json({
      message: "recipients must be a non-empty array",
    });
  }

  if (!subject || (!text && !html)) {
    return res.status(400).json({
      message: "subject and (text or html) are required",
    });
  }

  if (recipients.length > config.bulk.maxRecipientsPerRequest) {
    return res.status(400).json({
      message: `Too many recipients in one request (max ${config.bulk.maxRecipientsPerRequest})`,
    });
  }

  next();
};

module.exports = {
  validateSendEmail,
  validateBulkEmail,
};
