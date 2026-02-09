import rateLimit from 'express-rate-limit';

/**
 * Rate limiter for authentication endpoints
 * Protects against brute force attacks
 */
export const authRateLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes default
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '5'), // 5 requests per window
  message: {
    success: false,
    message: 'Too many authentication attempts from this IP, please try again later.',
    errorCode: 'AUTH_004'
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  skipSuccessfulRequests: false, // Count all requests
  skipFailedRequests: false, // Count failed requests too
});

/**
 * Stricter rate limiter for login endpoint
 * More aggressive protection against credential stuffing
 */
export const loginRateLimiter = rateLimit({
  windowMs: parseInt(process.env.LOGIN_RATE_LIMIT_WINDOW_MS || '600000'), // 10 minutes
  max: parseInt(process.env.LOGIN_RATE_LIMIT_MAX_REQUESTS || '3'), // 3 attempts per window
  message: {
    success: false,
    message: 'Too many login attempts. Please try again later.',
    errorCode: 'AUTH_004'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful logins
  skipFailedRequests: false,
});

/**
 * Rate limiter for OTP verification
 * Prevents OTP brute force attacks
 */
export const otpRateLimiter = rateLimit({
  windowMs: parseInt(process.env.OTP_RATE_LIMIT_WINDOW_MS || '300000'), // 5 minutes
  max: parseInt(process.env.OTP_RATE_LIMIT_MAX_REQUESTS || '5'), // 5 attempts per window
  message: {
    success: false,
    message: 'Too many OTP verification attempts. Please try again later.',
    errorCode: 'AUTH_004'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful verifications
  skipFailedRequests: false,
});

/**
 * General API rate limiter
 * Protects against general abuse
 */
export const generalRateLimiter = rateLimit({
  windowMs: parseInt(process.env.GENERAL_RATE_LIMIT_WINDOW_MS || '60000'), // 1 minute
  max: parseInt(process.env.GENERAL_RATE_LIMIT_MAX_REQUESTS || '100'), // 100 requests per minute
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.',
    errorCode: 'RATE_LIMIT_EXCEEDED'
  },
  standardHeaders: true,
  legacyHeaders: false,
});
