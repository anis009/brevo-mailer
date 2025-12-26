const express = require("express");
const emailService = require("../services/emailService");
const bulkEmailService = require("../services/bulkEmailService");
const {
  validateSendEmail,
  validateBulkEmail,
} = require("../middleware/validator");

const router = express.Router();

/**
 * POST /send
 * Send a single email
 * body: { to, subject, text?, html? }
 */
router.post("/send", validateSendEmail, async (req, res) => {
  try {
    const { to, subject, text, html } = req.body;
    const info = await emailService.sendEmail({ to, subject, text, html });

    res.json({
      message: "Email sent successfully",
      messageId: info.messageId,
    });
  } catch (error) {
    console.error("Send email error:", error);
    res.status(500).json({
      message: error.message || "Failed to send email",
    });
  }
});

/**
 * POST /send-bulk
 * Send bulk emails
 * body: {
 *   recipients: ["a@x.com","b@x.com"],
 *   subject: "Hello",
 *   text?: "...",
 *   html?: "..."
 * }
 *
 * Notes:
 * - Sends individually (better deliverability)
 * - Throttled (sleep between sends)
 * - IMPORTANT: Only send to people who opted in
 */
router.post("/send-bulk", validateBulkEmail, async (req, res) => {
  try {
    const { recipients, subject, text, html } = req.body;

    // IMPORTANT: Only send to people who opted in.
    // Bulk emailing without consent can violate laws + Brevo policy.

    const results = await bulkEmailService.sendBulk({
      recipients,
      subject,
      text,
      html,
    });

    res.json({
      message: "Bulk email completed",
      results,
    });
  } catch (error) {
    console.error("Bulk email error:", error);
    res.status(500).json({
      message: error.message || "Bulk email failed",
    });
  }
});

module.exports = router;
