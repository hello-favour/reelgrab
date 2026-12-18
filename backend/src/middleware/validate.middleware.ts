import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../errors/app-error.js";

export function validateBody<TSchema extends z.ZodType>(schema: TSchema) {
  return (request: Request, _response: Response, next: NextFunction): void => {
    const result = schema.safeParse(request.body);
    if (!result.success) {
      next(new AppError(400, "validation_error", "Request validation failed.", { issues: result.error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message })) }));
      return;
    }
    request.body = result.data;
    next();
  };
}
