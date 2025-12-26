require("dotenv").config();
const express = require("express");
const rateLimit = require("express-rate-limit");
const PQueue = require("p-queue").default;

const { sendEmail } = require("./mailer");

const app = express();
app.use(express.json({ limit: "1mb" }));

// basic protection so nobody abuses your endpoint
app.use(
  rateLimit({
    windowMs: 60 * 1000,
    max: 30, // 30 requests per minute per IP
  })
);

// Queue for bulk sending with throttle
const concurrency = Number(process.env.BULK_CONCURRENCY || 2);
const intervalMs = Number(process.env.BULK_INTERVAL_MS || 700);

const bulkQueue = new PQueue({ concurrency });

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

// Health
app.get("/", (req, res) => res.json({ ok: true }));

/**
 * POST /send
 * body: { to, subject, text?, html? }
 */
app.post("/send", async (req, res) => {
  try {
    const { to, subject, text, html } = req.body;

    if (!to || !subject || (!text && !html)) {
      return res.status(400).json({
        message: "Required: to, subject, and (text or html)",
      });
    }

    const info = await sendEmail({ to, subject, text, html });
    res.json({ message: "Sent", messageId: info.messageId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message || "Send failed" });
  }
});

/**
 * POST /send-bulk
 * body: {
 *   recipients: ["a@x.com","b@x.com"],
 *   subject: "Hello",
 *   text?: "...",
 *   html?: "..."
 * }
 *
 * Notes:
 * - send individually (better deliverability)
 * - throttled (sleep between sends)
 */
app.post("/send-bulk", async (req, res) => {
  try {
    const { recipients, subject, text, html } = req.body;

    if (!Array.isArray(recipients) || recipients.length === 0) {
      return res
        .status(400)
        .json({ message: "recipients must be a non-empty array" });
    }
    if (!subject || (!text && !html)) {
      return res
        .status(400)
        .json({ message: "subject and (text or html) are required" });
    }
    if (recipients.length > 1000) {
      return res
        .status(400)
        .json({ message: "Too many recipients in one request (max 1000)" });
    }

    // IMPORTANT: only send to people who opted in.
    // Bulk emailing without consent can violate laws + Brevo policy.

    const results = {
      total: recipients.length,
      queued: 0,
      sent: 0,
      failed: 0,
      errors: [],
    };

    // queue tasks
    recipients.forEach((to) => {
      results.queued += 1;

      bulkQueue.add(async () => {
        try {
          await sendEmail({ to, subject, text, html });
          results.sent += 1;
        } catch (e) {
          results.failed += 1;
          results.errors.push({ to, error: e.message });
        } finally {
          // throttle between sends to avoid provider limits
          await sleep(intervalMs);
        }
      });
    });

    // wait until all done
    await bulkQueue.onIdle();

    res.json({ message: "Bulk completed", results });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message || "Bulk failed" });
  }
});

const PORT = Number(process.env.PORT || 5000);
app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);
