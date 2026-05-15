import { logSecurityEvent } from '../utils/logger.js';

export const validate = (schema) => {
  return async (req, res, next) => {
    try {
      const validatedData = await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      req.body = validatedData.body || req.body;
      req.query = validatedData.query || req.query;
      req.params = validatedData.params || req.params;
      next();
    } catch (error) {
      if (error.errors) {
        const messages = error.errors.map(err => ({ field: err.path.join('.'), message: err.message }));
        logSecurityEvent('VALIDATION_FAILED', { ip: req.ip, path: req.path, errors: messages, body: req.body });
        return res.status(400).json({ success: false, message: 'Validation failed', errors: messages });
      }
      logSecurityEvent('VALIDATION_ERROR', { ip: req.ip, error: error.message });
      return res.status(400).json({ success: false, message: 'Invalid input data' });
    }
  };
};

export const sanitizeInput = (req, res, next) => {
  if (req.query) {
    const cleanQuery = {};
    for (const [key, value] of Object.entries(req.query)) {
      if (key.startsWith('$')) {
        logSecurityEvent('NOSQL_OPERATOR_DETECTED', { ip: req.ip, key, value });
        continue;
      }
      cleanQuery[key] = value;
    }
    req.query = cleanQuery;
  }

  if (req.body && typeof req.body === 'object') {
    const cleanBody = {};
    for (const [key, value] of Object.entries(req.body)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        logSecurityEvent('PROTOTYPE_POLLUTION_ATTEMPT', { ip: req.ip, key });
        continue;
      }
      cleanBody[key] = value;
    }
    req.body = cleanBody;
  }

  next();
};