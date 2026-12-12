const express = require("express");
const helmet = require("helmet");
const cors = require("cors");

const { corsOptions } = require("./config/cors");
const { apiLimiter } = require("./middleware/rateLimiters");
const apiRoutes = require("./routes");
const notFoundHandler = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(helmet());
app.use(cors(corsOptions));
app.use("/api", apiLimiter);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "IndiaHelpDesk API is running",
    health: "/api/health",
    apiBase: "/api",
  });
});

app.use("/api", apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
