# IndiaHelpDesk Backend

Express.js + Mongoose API for **IndiaHelpDesk**.

## Setup

1. Copy `.env.example` to `.env` and configure `MONGODB_URI` and `JWT_SECRET`.
2. Run in development:
   ```bash
   npm run dev
   ```
3. Run in production:
   ```bash
   npm start
   ```

## Health Endpoint

`GET /api/health` returns JSON status, environment, database state, uptime, and timestamp.
