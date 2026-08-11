import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../types';

/**
 * Global error handler middleware.
 * Never exposes stack traces or internal details to clients.
 */
export function errorHandler(
  err: Error & { status?: number; code?: string },
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Log full error server-side (without sensitive data)
  console.error('[Error]', {
    message: err.message,
    code: err.code,
    path: req.path,
    method: req.method,
    timestamp: new Date().toISOString(),
  });

  const status = err.status ?? 500;

  // User-facing error messages — never expose internal details
  let userMessage: string;
  let errorCode: string;

  if (status === 400) {
    userMessage = err.message || 'Invalid request. Please check your input.';
    errorCode = 'VALIDATION_ERROR';
  } else if (status === 404) {
    userMessage = 'The requested resource was not found.';
    errorCode = 'NOT_FOUND';
  } else if (status === 413) {
    userMessage = 'The uploaded file is too large. Please upload an image under 10MB.';
    errorCode = 'FILE_TOO_LARGE';
  } else if (status === 415) {
    userMessage = 'Unsupported image format. Please upload a JPG, PNG, or WebP image.';
    errorCode = 'UNSUPPORTED_FORMAT';
  } else if (status === 429) {
    userMessage = 'Too many requests. Please wait a moment and try again.';
    errorCode = 'RATE_LIMITED';
  } else {
    userMessage = 'Something went wrong. Please try again.';
    errorCode = 'INTERNAL_ERROR';
  }

  const response: ApiError = {
    error: errorCode,
    message: userMessage,
    code: errorCode,
  };

  res.status(status).json(response);
}

/**
 * 404 handler for unknown routes.
 */
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: 'NOT_FOUND',
    message: `Route ${req.method} ${req.path} not found`,
  });
}
