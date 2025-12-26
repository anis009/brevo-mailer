const express = require("express");
const rateLimiter = require("./middleware/rateLimiter");
const emailRoutes = require("./routes/emailRoutes");

const app = express();

// Middleware
app.use(express.json({ limit: "1mb" }));
app.use(rateLimiter);

// Health check
app.get("/", (req, res) => {
  res.json({
    ok: true,
    message: "Brevo Mailer API is running",
  });
});

// Routes
app.use("/", emailRoutes);

module.exports = app;
