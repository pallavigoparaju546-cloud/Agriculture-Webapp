import rateLimit from 'express-rate-limit';
import { config } from '../config';
import { Request, Response } from 'express';

/**
 * General API rate limiter
 */
export const generalLimiter = rateLimit({
  windowMs: config.security.rateLimitWindowMs,
  max: config.security.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'RATE_LIMITED',
    message: 'Too many requests. Please wait a moment and try again.',
  },
  skip: (req: Request) => {
    // Skip rate limiting in test environment
    return process.env.NODE_ENV === 'test';
  },
});

/**
 * Stricter rate limiter for expensive AI diagnosis endpoints.
 * AI inference is costly — prevent abuse.
 */
export const diagnosisLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute window
  max: 5, // Max 5 diagnosis requests per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'RATE_LIMITED',
    message: 'You have made too many analysis requests. Please wait a minute and try again.',
  },
  skip: (req: Request) => {
    return process.env.NODE_ENV === 'test';
  },
});

/**
 * Weather endpoint rate limiter (less strict — cached anyway)
 */
export const weatherLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'RATE_LIMITED',
    message: 'Too many weather requests. Please wait and try again.',
  },
  skip: (req: Request) => {
    return process.env.NODE_ENV === 'test';
  },
});
