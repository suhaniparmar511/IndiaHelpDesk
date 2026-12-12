const mongoose = require("mongoose");
const env = require("./env");

let listenersAttached = false;
let connectionPromise = null;

function attachConnectionListeners() {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on("connected", () => {
    console.log(
      `[database] Connected to MongoDB database: ${mongoose.connection.name || env.dbName}`
    );
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("[database] MongoDB connection lost (disconnected).");
  });

  mongoose.connection.on("reconnected", () => {
    console.log(
      `[database] Reconnected to MongoDB database: ${mongoose.connection.name || env.dbName}`
    );
  });

  mongoose.connection.on("error", (err) => {
    console.error("[database] MongoDB connection error:", err.message);
  });
}

async function connectDatabase(uriOverride) {
  // Prevent duplicate connections
  if (mongoose.connection.readyState === 1) {
    return true;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  const uri = uriOverride || env.mongodbUri;
  if (!uri) {
    console.error(
      "[database] MONGODB_URI is not set in backend/.env. Cannot connect to MongoDB Atlas."
    );
    return false;
  }

  attachConnectionListeners();

  const options = {
    serverSelectionTimeoutMS: 8000,
    maxPoolSize: 10,
  };

  // Enforce india_helpdesk database when connecting to Atlas (allow override DB in isolated tests)
  if (!uriOverride) {
    options.dbName = env.dbName;
  }

  connectionPromise = mongoose
    .connect(uri, options)
    .then(() => true)
    .catch((error) => {
      console.error("[database] MongoDB connection failed:", error.message);
      return false;
    })
    .finally(() => {
      connectionPromise = null;
    });

  return connectionPromise;
}

async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

function getDatabaseStatus() {
  const states = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };
  return states[mongoose.connection.readyState] || "unknown";
}

function getDatabaseName() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection.name || null;
  }
  return null;
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
  getDatabaseStatus,
  getDatabaseName,
};
