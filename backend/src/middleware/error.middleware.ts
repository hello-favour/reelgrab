import type { ErrorRequestHandler, RequestHandler } from "express";
import { AppError } from "../errors/app-error.js";
import { sendError } from "../lib/api-response.js";
import type { Logger } from "../lib/logger.js";

export const notFoundHandler: RequestHandler = (request, response) => {
  sendError(response, 404, request.requestId, "not_found", "The requested API route was not found.");
};

export function errorHandler(logger: Logger): ErrorRequestHandler {
  return (error: unknown, request, response, _next) => {
    if (response.headersSent) return;
    if (error instanceof AppError) {
      if (error.statusCode >= 500) logger.warn("request_rejected", { requestId: request.requestId, code: error.code, statusCode: error.statusCode });
      sendError(response, error.statusCode, request.requestId, error.code, error.message, error.details);
      return;
    }
    if (error instanceof SyntaxError && "body" in error) {
      sendError(response, 400, request.requestId, "invalid_json", "Request body must contain valid JSON.");
      return;
    }
    logger.error("unhandled_error", { requestId: request.requestId, error: error instanceof Error ? error.message : "unknown error" });
    sendError(response, 500, request.requestId, "internal_error", "An unexpected error occurred.");
  };
}
