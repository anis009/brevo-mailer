# Brevo Mailer API

A simple, production-ready email API service using Brevo SMTP with rate limiting and bulk sending capabilities.

## Features

- 📧 Single email sending
- 📨 Bulk email sending with queue management
- 🛡️ Built-in rate limiting protection
- ⚡ Throttled concurrent processing
- 🔒 Input validation
- 🚀 Express.js REST API

## Prerequisites

- Node.js 18+ (for native watch mode support)
- Brevo account with SMTP API key

## Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd brevo-mailer
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Edit `.env` with your credentials:
```env
PORT=5000

SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=YOUR_BREVO_SMTP_KEY

FROM_EMAIL=noreply@yourdomain.com
FROM_NAME=MyApp

BULK_CONCURRENCY=2
BULK_INTERVAL_MS=700
```

## Usage

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on the port specified in your `.env` file (default: 5000).

## API Endpoints

### Health Check
```http
GET /
```

Returns: `{ "ok": true }`

### Send Single Email
```http
POST /api/email/send
```

**Request Body:**
```json
{
  "to": "recipient@example.com",
  "subject": "Your Subject",
  "text": "Plain text content",
  "html": "<p>HTML content</p>"
}
```

**Response:**
```json
{
  "success": true,
  "messageId": "..."
}
```

### Send Bulk Emails
```http
POST /api/email/bulk
```

**Request Body:**
```json
{
  "emails": [
    {
      "to": "user1@example.com",
      "subject": "Subject 1",
      "text": "Message 1",
      "html": "<p>Message 1</p>"
    },
    {
      "to": "user2@example.com",
      "subject": "Subject 2",
      "text": "Message 2",
      "html": "<p>Message 2</p>"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "total": 2,
  "succeeded": 2,
  "failed": 0,
  "results": [...]
}
```

## Configuration

### Rate Limiting
- Default: 30 requests per minute per IP
- Configurable in `src/middleware/rateLimiter.js`

### Bulk Email Queue
- `BULK_CONCURRENCY`: Number of concurrent email sends (default: 2)
- `BULK_INTERVAL_MS`: Delay between batches in milliseconds (default: 700)

## Project Structure

```
brevo-mailer/
├── src/
│   ├── index.js              # Entry point
│   ├── app.js                # Express app setup
│   ├── config/
│   │   └── env.js            # Environment configuration
│   ├── middleware/
│   │   ├── rateLimiter.js    # Rate limiting middleware
│   │   └── validator.js      # Request validation
│   ├── routes/
│   │   └── emailRoutes.js    # Email API routes
│   ├── services/
│   │   ├── emailService.js   # Single email service
│   │   └── bulkEmailService.js # Bulk email service
│   └── utils/                # Utility functions
├── .env.example              # Environment variables template
├── package.json
└── README.md
```

## Error Handling

The API returns appropriate HTTP status codes:

- `200` - Success
- `400` - Bad request (validation error)
- `429` - Too many requests (rate limit exceeded)
- `500` - Server error

## Security

- Rate limiting enabled by default
- Input validation on all endpoints
- Environment variables for sensitive data
- IP-based request throttling

## License

ISC

## Support

For issues and questions, please open an issue in the repository.
