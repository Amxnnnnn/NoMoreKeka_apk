import { config as baseConfig } from './env';

/**
 * Production-specific configuration
 * 
 * This module extends the base configuration with production-specific settings
 * including security headers, CORS policies, and performance optimizations.
 */

export interface ProductionConfig {
  // Base configuration
  port: number;
  nodeEnv: string;
  databaseUrl: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  rateLimitWindowMs: number;
  rateLimitMaxRequests: number;
  otpExpiryMinutes: number;

  // Production-specific
  allowedOrigins: string[];
  logLevel: string;
  logFilePath?: string;
  enableHttps: boolean;
  sslCertPath?: string;
  sslKeyPath?: string;
  
  // Email configuration
  email: {
    service: string;
    host: string;
    port: number;
    secure: boolean;
    user: string;
    password: string;
    from: string;
  };

  // Security
  helmetCspDirectives: string;
  helmetHstsMaxAge: number;
  sessionSecret: string;

  // Database
  dbPoolMin: number;
  dbPoolMax: number;

  // Monitoring
  sentryDsn?: string;
  newRelicLicenseKey?: string;

  // Feature flags
  enableRegistration: boolean;
  enableOtpVerification: boolean;
  maintenanceMode: boolean;
}

/**
 * Load production configuration from environment variables
 */
export const productionConfig: ProductionConfig = {
  // Base configuration
  ...baseConfig,

  // CORS - Parse comma-separated origins
  allowedOrigins: process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map(origin => origin.trim())
    : ['https://yourdomain.com'],

  // Logging
  logLevel: process.env.LOG_LEVEL || 'info',
  logFilePath: process.env.LOG_FILE_PATH,

  // HTTPS
  enableHttps: process.env.ENABLE_HTTPS === 'true',
  sslCertPath: process.env.SSL_CERT_PATH,
  sslKeyPath: process.env.SSL_KEY_PATH,

  // Email configuration
  email: {
    service: process.env.EMAIL_SERVICE || 'smtp',
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: process.env.EMAIL_SECURE === 'true',
    user: process.env.EMAIL_USER || '',
    password: process.env.EMAIL_PASSWORD || '',
    from: process.env.EMAIL_FROM || 'noreply@yourdomain.com',
  },

  // Security headers
  helmetCspDirectives: process.env.HELMET_CSP_DIRECTIVES || "default-src 'self'",
  helmetHstsMaxAge: parseInt(process.env.HELMET_HSTS_MAX_AGE || '31536000'),
  sessionSecret: process.env.SESSION_SECRET || 'fallback-session-secret',

  // Database connection pool
  dbPoolMin: parseInt(process.env.DB_POOL_MIN || '2'),
  dbPoolMax: parseInt(process.env.DB_POOL_MAX || '10'),

  // Monitoring
  sentryDsn: process.env.SENTRY_DSN,
  newRelicLicenseKey: process.env.NEW_RELIC_LICENSE_KEY,

  // Feature flags
  enableRegistration: process.env.ENABLE_REGISTRATION !== 'false',
  enableOtpVerification: process.env.ENABLE_OTP_VERIFICATION !== 'false',
  maintenanceMode: process.env.MAINTENANCE_MODE === 'true',
};

/**
 * Validate production configuration
 * Throws error if critical production settings are missing or invalid
 */
export function validateProductionConfig(): void {
  const errors: string[] = [];

  // Check critical environment variables
  if (productionConfig.nodeEnv === 'production') {
    // JWT Secret validation
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      errors.push('JWT_SECRET must be at least 32 characters in production');
    }

    // Database URL validation
    if (!process.env.DATABASE_URL) {
      errors.push('DATABASE_URL is required in production');
    } else if (!process.env.DATABASE_URL.includes('sslmode=require')) {
      console.warn('⚠️  WARNING: Database connection should use SSL in production');
    }

    // Session secret validation
    if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
      errors.push('SESSION_SECRET must be at least 32 characters in production');
    }

    // CORS validation
    if (productionConfig.allowedOrigins.includes('*')) {
      errors.push('ALLOWED_ORIGINS should not include wildcard (*) in production');
    }

    // HTTPS validation
    if (productionConfig.enableHttps) {
      if (!productionConfig.sslCertPath || !productionConfig.sslKeyPath) {
        errors.push('SSL_CERT_PATH and SSL_KEY_PATH are required when HTTPS is enabled');
      }
    } else {
      console.warn('⚠️  WARNING: HTTPS is not enabled. This is not recommended for production');
    }

    // Email configuration validation
    if (productionConfig.enableOtpVerification) {
      if (!productionConfig.email.user || !productionConfig.email.password) {
        errors.push('Email configuration (EMAIL_USER, EMAIL_PASSWORD) is required for OTP verification');
      }
    }
  }

  if (errors.length > 0) {
    throw new Error(`Production configuration validation failed:\n${errors.join('\n')}`);
  }
}

/**
 * Get configuration based on environment
 */
export function getConfig(): ProductionConfig {
  if (process.env.NODE_ENV === 'production') {
    validateProductionConfig();
    return productionConfig;
  }
  return productionConfig; // Return same config but without validation in dev
}
