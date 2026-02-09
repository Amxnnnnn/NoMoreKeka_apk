/**
 * Security event types for audit trail
 */
export enum SecurityEventType {
  USER_REGISTERED = 'USER_REGISTERED',
  USER_LOGIN_SUCCESS = 'USER_LOGIN_SUCCESS',
  USER_LOGIN_FAILED = 'USER_LOGIN_FAILED',
  OTP_GENERATED = 'OTP_GENERATED',
  OTP_VERIFIED_SUCCESS = 'OTP_VERIFIED_SUCCESS',
  OTP_VERIFIED_FAILED = 'OTP_VERIFIED_FAILED',
  TOKEN_GENERATED = 'TOKEN_GENERATED',
  TOKEN_VALIDATION_FAILED = 'TOKEN_VALIDATION_FAILED',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  UNAUTHORIZED_ACCESS = 'UNAUTHORIZED_ACCESS',
  VALIDATION_ERROR = 'VALIDATION_ERROR'
}

/**
 * Security event log entry
 */
export interface SecurityEvent {
  timestamp: string;
  eventType: SecurityEventType;
  userId?: string;
  email?: string;
  ipAddress?: string;
  userAgent?: string;
  details?: any;
  success: boolean;
}

/**
 * Logger class for security events
 */
class SecurityLogger {
  /**
   * Log a security event
   */
  logSecurityEvent(event: SecurityEvent): void {
    const logEntry = {
      ...event,
      timestamp: event.timestamp || new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development'
    };

    // In production, this would send to a logging service (e.g., CloudWatch, Datadog, etc.)
    // For now, we'll use console with structured logging
    if (event.success) {
      console.log('[SECURITY_EVENT]', JSON.stringify(logEntry));
    } else {
      console.warn('[SECURITY_EVENT]', JSON.stringify(logEntry));
    }

    // In production, you might also want to:
    // 1. Send to a centralized logging service
    // 2. Store in a separate audit database table
    // 3. Trigger alerts for critical events
  }

  /**
   * Log user registration
   */
  logUserRegistration(userId: string, email: string, ipAddress?: string): void {
    this.logSecurityEvent({
      timestamp: new Date().toISOString(),
      eventType: SecurityEventType.USER_REGISTERED,
      userId,
      email,
      ipAddress,
      success: true,
      details: { action: 'User account created' }
    });
  }

  /**
   * Log successful login
   */
  logLoginSuccess(userId: string, email: string, ipAddress?: string, userAgent?: string): void {
    this.logSecurityEvent({
      timestamp: new Date().toISOString(),
      eventType: SecurityEventType.USER_LOGIN_SUCCESS,
      userId,
      email,
      ipAddress,
      userAgent,
      success: true,
      details: { action: 'User logged in successfully' }
    });
  }

  /**
   * Log failed login attempt
   */
  logLoginFailure(email: string, reason: string, ipAddress?: string, userAgent?: string): void {
    this.logSecurityEvent({
      timestamp: new Date().toISOString(),
      eventType: SecurityEventType.USER_LOGIN_FAILED,
      email,
      ipAddress,
      userAgent,
      success: false,
      details: { reason }
    });
  }

  /**
   * Log OTP generation
   */
  logOTPGeneration(userId: string, purpose: string, ipAddress?: string): void {
    this.logSecurityEvent({
      timestamp: new Date().toISOString(),
      eventType: SecurityEventType.OTP_GENERATED,
      userId,
      ipAddress,
      success: true,
      details: { purpose }
    });
  }

  /**
   * Log successful OTP verification
   */
  logOTPVerificationSuccess(userId: string, purpose: string, ipAddress?: string): void {
    this.logSecurityEvent({
      timestamp: new Date().toISOString(),
      eventType: SecurityEventType.OTP_VERIFIED_SUCCESS,
      userId,
      ipAddress,
      success: true,
      details: { purpose }
    });
  }

  /**
   * Log failed OTP verification
   */
  logOTPVerificationFailure(userId: string, reason: string, ipAddress?: string): void {
    this.logSecurityEvent({
      timestamp: new Date().toISOString(),
      eventType: SecurityEventType.OTP_VERIFIED_FAILED,
      userId,
      ipAddress,
      success: false,
      details: { reason }
    });
  }

  /**
   * Log token generation
   */
  logTokenGeneration(userId: string, ipAddress?: string): void {
    this.logSecurityEvent({
      timestamp: new Date().toISOString(),
      eventType: SecurityEventType.TOKEN_GENERATED,
      userId,
      ipAddress,
      success: true,
      details: { action: 'JWT token generated' }
    });
  }

  /**
   * Log token validation failure
   */
  logTokenValidationFailure(reason: string, ipAddress?: string): void {
    this.logSecurityEvent({
      timestamp: new Date().toISOString(),
      eventType: SecurityEventType.TOKEN_VALIDATION_FAILED,
      ipAddress,
      success: false,
      details: { reason }
    });
  }

  /**
   * Log rate limit exceeded
   */
  logRateLimitExceeded(ipAddress: string, endpoint: string): void {
    this.logSecurityEvent({
      timestamp: new Date().toISOString(),
      eventType: SecurityEventType.RATE_LIMIT_EXCEEDED,
      ipAddress,
      success: false,
      details: { endpoint }
    });
  }

  /**
   * Log unauthorized access attempt
   */
  logUnauthorizedAccess(endpoint: string, ipAddress?: string, userAgent?: string): void {
    this.logSecurityEvent({
      timestamp: new Date().toISOString(),
      eventType: SecurityEventType.UNAUTHORIZED_ACCESS,
      ipAddress,
      userAgent,
      success: false,
      details: { endpoint }
    });
  }

  /**
   * Log validation error
   */
  logValidationError(endpoint: string, errors: any, ipAddress?: string): void {
    this.logSecurityEvent({
      timestamp: new Date().toISOString(),
      eventType: SecurityEventType.VALIDATION_ERROR,
      ipAddress,
      success: false,
      details: { endpoint, errors }
    });
  }
}

// Export singleton instance
export const securityLogger = new SecurityLogger();
