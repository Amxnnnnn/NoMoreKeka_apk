import { Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { AuthenticatedRequest } from '../types';
import { securityLogger } from '../utils/logger';

/**
 * Middleware to authenticate JWT tokens
 */
export const authenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
  const ipAddress = req.ip || req.socket.remoteAddress;
  const userAgent = req.get('user-agent');

  if (!token) {
    securityLogger.logUnauthorizedAccess(req.path, ipAddress, userAgent);
    return res.status(401).json({
      success: false,
      message: 'Access token is required',
      errorCode: 'AUTH_003'
    });
  }

  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    let errorCode = 'AUTH_003';
    let message = 'Invalid or expired token';

    if (error instanceof Error) {
      if (error.message.includes('expired')) {
        errorCode = 'AUTH_003';
        message = 'Token has expired';
        securityLogger.logTokenValidationFailure('Token expired', ipAddress);
      } else if (error.message.includes('invalid')) {
        errorCode = 'AUTH_003';
        message = 'Invalid token';
        securityLogger.logTokenValidationFailure('Invalid token', ipAddress);
      }
    }

    return res.status(401).json({
      success: false,
      message,
      errorCode
    });
  }
};