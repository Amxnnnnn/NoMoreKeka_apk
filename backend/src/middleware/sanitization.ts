import { Request, Response, NextFunction } from 'express';

/**
 * Sanitize string to prevent XSS and injection attacks
 */
const sanitizeValue = (value: any): any => {
  if (typeof value === 'string') {
    // Remove HTML tags
    let sanitized = value.replace(/<[^>]*>/g, '');
    
    // Remove script tags and their content
    sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    
    // Escape special characters that could be used in SQL injection
    // Note: We're using Prisma ORM which handles SQL injection prevention,
    // but this adds an extra layer of security
    sanitized = sanitized.replace(/[;'"\\]/g, (char) => {
      switch (char) {
        case ';': return '';
        case "'": return "''";
        case '"': return '""';
        case '\\': return '\\\\';
        default: return char;
      }
    });
    
    return sanitized.trim();
  }
  
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  
  if (typeof value === 'object' && value !== null) {
    const sanitized: any = {};
    for (const key in value) {
      if (value.hasOwnProperty(key)) {
        sanitized[key] = sanitizeValue(value[key]);
      }
    }
    return sanitized;
  }
  
  return value;
};

/**
 * Middleware to sanitize request body, query, and params
 */
export const sanitizeInput = (req: Request, res: Response, next: NextFunction): void => {
  // Sanitize body
  if (req.body) {
    req.body = sanitizeValue(req.body);
  }
  
  // Sanitize query parameters
  if (req.query) {
    req.query = sanitizeValue(req.query);
  }
  
  // Sanitize URL parameters
  if (req.params) {
    req.params = sanitizeValue(req.params);
  }
  
  next();
};
