import type { Request, Response, NextFunction } from "express";

export function notFound(req: Request, res: Response) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  console.error("[error]", err);

  if (err?.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "field";
    return res.status(409).json({ message: `${field} already in use` });
  }

  if (err?.name === "ValidationError") {
    return res.status(400).json({ message: err.message });
  }

  const status = err?.status || 500;
  res.status(status).json({ message: err?.message || "Server error" });
}
