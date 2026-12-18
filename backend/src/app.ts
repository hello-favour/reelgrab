import cors from "cors";
import express from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import type { Environment } from "./config/env.js";
import { createVideosRouter } from "./api/videos/videos.router.js";
import { AppError } from "./errors/app-error.js";
import { sendError, sendSuccess } from "./lib/api-response.js";
import { Logger } from "./lib/logger.js";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware.js";
import { requestContext } from "./middleware/request-context.middleware.js";
import { ProviderRegistry } from "./providers/provider-registry.js";

export function createApp(environment: Environment, providers = new ProviderRegistry()): express.Express {
  const app = express();
  const logger = new Logger(environment.LOG_LEVEL);

  app.disable("x-powered-by");
  app.set("trust proxy", environment.TRUST_PROXY);
  app.use(requestContext(logger));
  app.use(helmet({ crossOriginResourcePolicy: { policy: "same-site" } }));
  app.use(cors({
    origin: (origin, callback) => {
      if (!origin || environment.FRONTEND_ORIGINS.includes(origin)) callback(null, true);
      else callback(new AppError(403, "origin_not_allowed", "This browser origin is not approved."));
    },
    credentials: false,
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type", "X-Request-Id"],
    maxAge: 86_400,
  }));
  app.use(express.json({ limit: environment.MAX_JSON_BODY, strict: true, type: "application/json" }));
  app.use(rateLimit({
    windowMs: environment.RATE_LIMIT_WINDOW_MS,
    limit: environment.RATE_LIMIT_MAX,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (request, response) => sendError(response, 429, request.requestId, "rate_limited", "Too many requests. Try again later."),
  }));

  app.get("/health", (request, response) => sendSuccess(response, 200, request.requestId, { status: "ok", service: "reelgrab-api" }));
  app.use("/api/v1/videos", createVideosRouter(providers));
  app.use(notFoundHandler);
  app.use(errorHandler(logger));
  return app;
}
