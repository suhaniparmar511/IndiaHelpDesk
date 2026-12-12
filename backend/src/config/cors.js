const env = require("./env");

function getAllowedOrigins() {
  return env.frontendUrl
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

const corsOptions = {
  origin(origin, callback) {
    // Allow non-browser clients (curl, server-to-server, Supertest) with no Origin header
    if (!origin) {
      return callback(null, true);
    }

    const allowedOrigins = getAllowedOrigins();
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    const err = new Error(`CORS policy blocked origin: ${origin}`);
    err.statusCode = 403;
    return callback(err);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "Accept-Language", "X-Language"],
};

module.exports = {
  corsOptions,
  getAllowedOrigins,
};
