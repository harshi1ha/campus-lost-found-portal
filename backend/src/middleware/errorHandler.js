import { logSecurityEvent, logger } from '../utils/logger.js';

export const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  logger.error('Error occurred', { message: err.message, stack: err.stack, path: req.path, method: req.method, ip: req.ip });

  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid ID format' });
  }

  if (err.code === 11000) {
    logSecurityEvent('DUPLICATE_KEY_ERROR', { ip: req.ip, fields: err.keyValue });
    return res.status(400).json({ success: false, message: 'Duplicate field value entered' });
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(val => val.message);
    return res.status(400).json({ success: false, message: 'Validation Error', errors: messages });
  }

  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: 'Token expired' });
  }

  res.status(err.statusCode || 500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' ? 'Server Error' : err.message || 'Server Error'
  });
};

export const notFound = (req, res, next) => {
  logSecurityEvent('ROUTE_NOT_FOUND', { ip: req.ip, path: req.path, method: req.method });
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
};