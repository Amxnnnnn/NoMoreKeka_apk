import https from 'https';
import http from 'http';
import fs from 'fs';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { getConfig, validateProductionConfig } from './config/production';
import authRoutes from './routes/authRoutes';
import { errorHandler } from './middleware/errorHandler';
import { generalRateLimiter } from './middleware/rateLimiter';
import { sanitizeInput } from './middleware/sanitization';
import { logger } from './utils/logger';

/**
 * Production server setup with HTTPS, security headers, and monitoring
 */

// Validate production configuration
if (process.env.NODE_ENV === 'production') {
  try {
    validateProductionConfig();
    logger.info('✓ Production configuration validated successfully');
  } catch (error) {
    logger.error('✗ Production configuration validation failed:', error);
    process.exit(1);
  }
}

const config = getConfig();
const app = express();

// Trust proxy (required for rate limiting behind reverse proxy)
app.set('trust proxy', 1);

// Security middleware - Helmet with production settings
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
    hsts: {
      maxAge: config.helmetHstsMaxAge,
      includeSubDomains: true,
      preload: true,
    },
    frameguard: {
      action: 'deny',
    },
    noSniff: true,
    xssFilter: true,
  })
);

// CORS with production origins
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, Postman, etc.)
      if (!origin) return callback(null, true);

      if (config.allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        logger.warn(`CORS blocked request from origin: ${origin}`);
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Compression middleware
app.use(compression());

// Rate limiting
app.use(generalRateLimiter);

// Body parsing middleware with size limits
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Input sanitization
app.use(sanitizeInput);

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info({
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
    });
  });
  next();
});

// Maintenance mode check
app.use((req, res, next) => {
  if (config.maintenanceMode && req.path !== '/health') {
    return res.status(503).json({
      success: false,
      message: 'Service temporarily unavailable for maintenance',
      errorCode: 'MAINTENANCE_MODE',
    });
  }
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Auth API is running',
    environment: config.nodeEnv,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Readiness check (includes database connectivity)
app.get('/ready', async (req, res) => {
  try {
    // Check database connection
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();
    await prisma.$queryRaw`SELECT 1`;
    await prisma.$disconnect();

    res.json({
      success: true,
      message: 'Service is ready',
      checks: {
        database: 'connected',
      },
    });
  } catch (error) {
    logger.error('Readiness check failed:', error);
    res.status(503).json({
      success: false,
      message: 'Service not ready',
      errorCode: 'NOT_READY',
    });
  }
});

// Auth routes
app.use('/api/auth', authRoutes);

// 404 handler
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found',
    errorCode: 'ENDPOINT_NOT_FOUND',
  });
});

// Global error handler
app.use(errorHandler);

// Graceful shutdown handler
const gracefulShutdown = (signal: string) => {
  logger.info(`${signal} received. Starting graceful shutdown...`);
  
  server.close(() => {
    logger.info('HTTP server closed');
    
    // Close database connections
    import('@prisma/client').then(({ PrismaClient }) => {
      const prisma = new PrismaClient();
      prisma.$disconnect().then(() => {
        logger.info('Database connections closed');
        process.exit(0);
      });
    });
  });

  // Force shutdown after 30 seconds
  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 30000);
};

// Create server (HTTP or HTTPS based on configuration)
let server: http.Server | https.Server;

if (config.enableHttps && config.sslCertPath && config.sslKeyPath) {
  // HTTPS server
  const httpsOptions = {
    cert: fs.readFileSync(config.sslCertPath),
    key: fs.readFileSync(config.sslKeyPath),
  };
  server = https.createServer(httpsOptions, app);
  logger.info('HTTPS server configured');
} else {
  // HTTP server
  server = http.createServer(app);
  if (config.nodeEnv === 'production') {
    logger.warn('⚠️  Running HTTP server in production. HTTPS is recommended.');
  }
}

// Start server
if (process.env.NODE_ENV !== 'test') {
  server.listen(config.port, () => {
    logger.info(`🚀 Auth API server running on port ${config.port}`);
    logger.info(`📊 Environment: ${config.nodeEnv}`);
    logger.info(`📊 Health check: ${config.enableHttps ? 'https' : 'http'}://localhost:${config.port}/health`);
    logger.info(`📊 Ready check: ${config.enableHttps ? 'https' : 'http'}://localhost:${config.port}/ready`);
    
    if (config.maintenanceMode) {
      logger.warn('⚠️  MAINTENANCE MODE ENABLED');
    }
  });

  // Register shutdown handlers
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  // Handle uncaught exceptions
  process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception:', error);
    gracefulShutdown('UNCAUGHT_EXCEPTION');
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    gracefulShutdown('UNHANDLED_REJECTION');
  });
}

export default app;
