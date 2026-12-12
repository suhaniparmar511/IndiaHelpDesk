const express = require("express");
const env = require("../config/env");
const {
  getDatabaseName,
  getDatabaseStatus,
} = require("../config/database");

const router = express.Router();

router.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Health check successful",
    data: {
      service: "IndiaHelpDesk API",
      status: "ok",
      database: getDatabaseStatus(),
      databaseName: getDatabaseName(),
      environment: env.nodeEnv,
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

module.exports = router;
