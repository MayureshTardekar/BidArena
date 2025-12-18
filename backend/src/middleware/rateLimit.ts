import rateLimit from 'express-rate-limit';

/**
 * Rate limiter for authentication endpoints
 * Limits: 100 requests per 15 minutes (increased for development)
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window (was 5)
  message: {
    error: 'Too many authentication attempts, please try again after 15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false
});

/**
 * Rate limiter for general API endpoints
 * Limits: 1000 requests per 15 minutes (increased for development)
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // 1000 requests per window (was 100)
  message: {
    error: 'Too many requests, please try again later'
  },
  standardHeaders: true,
  legacyHeaders: false
});

/**
 * Strict rate limiter for sensitive operations (bidding, payments)
 * Limits: 200 requests per 15 minutes (increased for development)
 */
export const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // 200 requests per window (was 20)
  message: {
    error: 'Too many requests for this operation, please slow down'
  },
  standardHeaders: true,
  legacyHeaders: false
});

