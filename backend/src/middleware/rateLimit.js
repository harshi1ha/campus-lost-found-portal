import rateLimit from 'express-rate-limit';
import { logSecurityEvent } from '../utils/logger.js';

export const apiLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests from this IP. Please try again later.', retryAfter: '15 minutes' },
  handler: (req, res, next, options) => {
    logSecurityEvent('RATE_LIMIT_EXCEEDED', { ip: req.ip, path: req.path, userAgent: req.headers['user-agent'] });
    res.status(429).json(options.message);
  }
});

export const authLimiter = rateLimit({
  windowMs: parseInt(process.env.AUTH_RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.AUTH_RATE_LIMIT_MAX) || 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { success: false, message: 'Too many authentication attempts. Please try again after 15 minutes.', retryAfter: '15 minutes' },
  handler: (req, res, next, options) => {
    logSecurityEvent('AUTH_RATE_LIMIT_EXCEEDED', { ip: req.ip, email: req.body?.email, path: req.path });
    res.status(429).json(options.message);
  }
});

export const strictLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again after 1 hour.', retryAfter: '1 hour' }
});