import { createApp } from "./app.js";
import { loadEnvironment } from "./config/env.js";
import { Logger } from "./lib/logger.js";

const environment = loadEnvironment();
const logger = new Logger(environment.LOG_LEVEL);
const app = createApp(environment);

const server = app.listen(environment.PORT, () => {
  logger.info("server_started", { port: environment.PORT, environment: environment.NODE_ENV });
});

function shutdown(signal: string): void {
  logger.info("server_stopping", { signal });
  server.close((error) => {
    if (error) {
      logger.error("server_shutdown_failed", { error: error.message });
      process.exitCode = 1;
    }
    process.exit();
  });
}

process.once("SIGTERM", () => shutdown("SIGTERM"));
process.once("SIGINT", () => shutdown("SIGINT"));
