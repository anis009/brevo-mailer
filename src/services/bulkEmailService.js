const PQueue = require("p-queue").default;
const config = require("../config/env");
const emailService = require("./emailService");

class BulkEmailService {
  constructor() {
    this.queue = new PQueue({ concurrency: config.bulk.concurrency });
  }

  sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async sendBulk({ recipients, subject, text, html }) {
    const results = {
      total: recipients.length,
      queued: 0,
      sent: 0,
      failed: 0,
      errors: [],
    };

    // Queue tasks
    recipients.forEach((to) => {
      results.queued += 1;

      this.queue.add(async () => {
        try {
          await emailService.sendEmail({ to, subject, text, html });
          results.sent += 1;
        } catch (error) {
          results.failed += 1;
          results.errors.push({ to, error: error.message });
        } finally {
          // Throttle between sends to avoid provider limits
          await this.sleep(config.bulk.intervalMs);
        }
      });
    });

    // Wait until all done
    await this.queue.onIdle();

    return results;
  }
}

module.exports = new BulkEmailService();
