import { Request, Response, NextFunction } from 'express';

/**
 * List of sensitive fields that should be redacted from logs
 */
const SENSITIVE_FIELDS = [
  'password',
  'token',
  'authorization',
  'cardNumber',
  'cvv',
  'cvc',
  'cardCvc',
  'cardExpiry',
  'ssn',
  'socialSecurityNumber',
  'secret',
  'apiKey',
  'apikey',
  'accessToken',
  'refreshToken'
];

/**
 * Recursively sanitize object to remove sensitive data
 */
function sanitizeObject(obj: any, depth = 0): any {
  // Prevent infinite recursion
  if (depth > 10) return '[Max Depth Reached]';
  
  if (obj === null || obj === undefined) return obj;
  
  if (typeof obj !== 'object') return obj;
  
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item, depth + 1));
  }
  
  const sanitized: any = {};
  for (const [key, value] of Object.entries(obj)) {
    const lowerKey = key.toLowerCase();
    
    // Check if this field is sensitive
    if (SENSITIVE_FIELDS.some(field => lowerKey.includes(field.toLowerCase()))) {
      sanitized[key] = '***REDACTED***';
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeObject(value, depth + 1);
    } else {
      sanitized[key] = value;
    }
  }
  
  return sanitized;
}

/**
 * Request logging middleware
 * Automatically redacts sensitive information
 */
export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  const timestamp = new Date().toISOString();
  
  // Sanitize request data before logging
  const sanitizedBody = req.body ? sanitizeObject(req.body) : undefined;
  const sanitizedQuery = req.query ? sanitizeObject(req.query) : undefined;
  
  // Remove Authorization header from logs
  const sanitizedHeaders = { ...req.headers };
  if (sanitizedHeaders.authorization) {
    sanitizedHeaders.authorization = '***REDACTED***';
  }

  // Log request (only in development)
  if (process.env.NODE_ENV === 'development') {
    console.log(`[${timestamp}] ${req.method} ${req.path}`, {
      ip: req.ip,
      userAgent: req.get('user-agent'),
      ...(sanitizedBody && Object.keys(sanitizedBody).length > 0 && { body: sanitizedBody }),
      ...(sanitizedQuery && Object.keys(sanitizedQuery).length > 0 && { query: sanitizedQuery })
    });
  }

  // Log response when finished
  res.on('finish', () => {
    const duration = Date.now() - start;
    const logLevel = res.statusCode >= 400 ? 'ERROR' : 'INFO';
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`[${timestamp}] ${req.method} ${req.path} ${res.statusCode} - ${duration}ms [${logLevel}]`);
    }
  });

  next();
};

