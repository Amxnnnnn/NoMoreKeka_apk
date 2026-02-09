import { Request, Response, NextFunction } from 'express';

/**
 * Custom error class for application errors
 */
export class AppError extends Error {
  public statusCode: number;
  public errorCode: string;
  public isOperational: boolean;

  constructor(message: string, statusCode: number, errorCode: string) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Error codes mapping
 */
export const ErrorCodes = {
  // Authentication errors
  AUTH_001: 'Invalid credentials',
  AUTH_002: 'Account not verified',
  AUTH_003: 'Token expired',
  AUTH_004: 'Rate limit exceeded',
  AUTH_005: 'User already exists',
  
  // Validation errors
  VALIDATION_001: 'Invalid email format',
  VALIDATION_002: 'Weak password',
  VALIDATION_ERROR: 'Validation error',
  
  // OTP errors
  OTP_001: 'Invalid OTP code',
  OTP_002: 'OTP expired',
  
  // System errors
  INTERNAL_ERROR: 'Internal server error',
  SYSTEM_ERROR: 'System configuration error',
  ENDPOINT_NOT_FOUND: 'API endpoint not found',
  RATE_LIMIT_EXCEEDED: 'Too many requests'
} as const;

/**
 * Centralized error handling middleware
 */
export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Log error for monitoring
  console.error('Error occurred:', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    timestamp: new Date().toISOString()
  });

  // Handle AppError instances
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errorCode: err.errorCode
    });
    return;
  }

  // Handle validation errors from Joi
  if (err.name === 'ValidationError') {
    res.status(400).json({
      success: false,
      message: err.message,
      errorCode: 'VALIDATION_ERROR'
    });
    return;
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    res.status(401).json({
      success: false,
      message: 'Invalid token',
      errorCode: 'AUTH_003'
    });
    return;
  }

  if (err.name === 'TokenExpiredError') {
    res.status(401).json({
      success: false,
      message: 'Token expired',
      errorCode: 'AUTH_003'
    });
    return;
  }

  // Handle Prisma errors
  if (err.name === 'PrismaClientKnownRequestError') {
    res.status(400).json({
      success: false,
      message: 'Database operation failed',
      errorCode: 'INTERNAL_ERROR'
    });
    return;
  }

  // Default error response for unknown errors
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    errorCode: 'INTERNAL_ERROR'
  });
};

/**
 * Async handler wrapper to catch errors in async route handlers
 */
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
