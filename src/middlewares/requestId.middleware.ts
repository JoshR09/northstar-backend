import type { NextFunction, Request, Response } from "express";

export function requestId(req: Request, _res: Response, next: NextFunction) {
  const headerValue = req.header("x-request-id");
  const requestId = headerValue && headerValue.trim() ? headerValue : cryptoRandomId();

  (req as any).requestId = requestId;
  (globalThis as Record<string, unknown>).__requestId = requestId;

  next();
}

function cryptoRandomId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

