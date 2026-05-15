import { logSecurityEvent } from '../utils/logger.js';

export const generateCsrfToken = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < 32; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
};

export const csrfProtection = (req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  const contentType = req.headers['content-type'] || '';
  if (!contentType.includes('application/json')) {
    logSecurityEvent('INVALID_CONTENT_TYPE', { ip: req.ip, path: req.path, contentType, method: req.method });
    return res.status(415).json({ success: false, message: 'Invalid content type. JSON required.' });
  }

  const origin = req.headers.origin || req.headers.referer;
  const allowedOrigins = [process.env.CLIENT_URL, 'http://localhost:5173', 'http://localhost:3000'];

  if (origin) {
    const isAllowed = allowedOrigins.some(allowed => origin.startsWith(allowed));
    if (!isAllowed) {
      logSecurityEvent('CSRF_ORIGIN_MISMATCH', { ip: req.ip, path: req.path, origin, method: req.method });
      return res.status(403).json({ success: false, message: 'Invalid origin. Request rejected for security.' });
    }
  }

  const csrfToken = req.headers['x-csrf-token'];
  const csrfCookie = req.cookies?.csrfToken;

  if (!csrfToken || !csrfCookie || csrfToken !== csrfCookie) {
    logSecurityEvent('CSRF_TOKEN_MISMATCH', { ip: req.ip, path: req.path, hasToken: !!csrfToken, hasCookie: !!csrfCookie, method: req.method });
    return res.status(403).json({ success: false, message: 'Invalid or missing CSRF token. Request rejected.' });
  }

  next();
};

export const setCsrfToken = (req, res, next) => {
  if (!req.cookies?.csrfToken) {
    const token = generateCsrfToken();
    res.cookie('csrfToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000,
      path: '/'
    });
    res.setHeader('X-CSRF-Token', token);
  } else {
    res.setHeader('X-CSRF-Token', req.cookies.csrfToken);
  }
  next();
};