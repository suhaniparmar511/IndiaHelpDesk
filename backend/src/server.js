const app = require("./app");
const env = require("./config/env");
const {
  connectDatabase,
  disconnectDatabase,
} = require("./config/database");

async function startServer() {
  const connected = await connectDatabase();
  if (!connected) {
    console.error(
      "[server] Startup aborted because initial MongoDB connection failed."
    );
    process.exit(1);
  }

  const server = app.listen(env.port, () => {
    console.log(
      `[server] IndiaHelpDesk backend running on http://localhost:${env.port} (${env.nodeEnv})`
    );
  });

  const shutdown = async (signal) => {
    console.log(`[server] Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

startServer();
