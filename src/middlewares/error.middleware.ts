import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { logger } from "../config/logger";

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "VALIDATION_ERROR",
      message: "Request validation failed.",
      details: err.issues,
      requestId: (req as any).requestId,
    });
  }

  logger.error({ err, requestId: (req as any).requestId }, "Unhandled error");

  return res.status(500).json({
    error: "INTERNAL_SERVER_ERROR",
    message: "Something went wrong.",
    requestId: (req as any).requestId,
  });
}

