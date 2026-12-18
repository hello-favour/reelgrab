import type { Response } from "express";
import type { ErrorDetails } from "../errors/app-error.js";

export function sendSuccess<T>(response: Response, statusCode: number, requestId: string, data: T): void {
  response.status(statusCode).json({ success: true, data, meta: { requestId } });
}

export function sendError(response: Response, statusCode: number, requestId: string, code: string, message: string, details?: ErrorDetails): void {
  const error = details ? { code, message, details } : { code, message };
  response.status(statusCode).json({ success: false, error, meta: { requestId } });
}
