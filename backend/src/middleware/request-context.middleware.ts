import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import type { Logger } from "../lib/logger.js";

export function requestContext(logger: Logger) {
  return (request: Request, response: Response, next: NextFunction): void => {
    const receivedRequestId = request.header("x-request-id");
    request.requestId = receivedRequestId && /^[A-Za-z0-9_-]{8,128}$/.test(receivedRequestId) ? receivedRequestId : randomUUID();
    response.setHeader("x-request-id", request.requestId);
    const startedAt = performance.now();
    response.on("finish", () => {
      logger.info("http_request", {
        requestId: request.requestId,
        method: request.method,
        path: request.path,
        statusCode: response.statusCode,
        durationMs: Math.round(performance.now() - startedAt),
      });
    });
    next();
  };
}
