import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { logSecurityEvent } from '../utils/logger.js';

export const authenticate = async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) {
      logSecurityEvent('UNAUTHORIZED_ACCESS_ATTEMPT', { ip: req.ip, path: req.path, reason: 'No token provided' });
      return res.status(401).json({ success: false, message: 'Authentication required. Please log in.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
      issuer: 'campus-lost-found',
      audience: 'campus-lost-found-client'
    });

    const user = await User.findById(decoded.id).select('+failedLoginAttempts +lockUntil');
    if (!user) {
      logSecurityEvent('TOKEN_USER_NOT_FOUND', { userId: decoded.id, ip: req.ip });
      return res.status(401).json({ success: false, message: 'User not found. Token may be invalid.' });
    }

    if (user.isLocked()) {
      logSecurityEvent('LOCKED_ACCOUNT_ACCESS_ATTEMPT', { userId: user._id, ip: req.ip });
      return res.status(423).json({ success: false, message: 'Account is temporarily locked due to multiple failed login attempts.' });
    }

    if (!user.isActive) {
      logSecurityEvent('INACTIVE_ACCOUNT_ACCESS_ATTEMPT', { userId: user._id, ip: req.ip });
      return res.status(403).json({ success: false, message: 'Account has been suspended. Contact admin.' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      logSecurityEvent('EXPIRED_TOKEN_USED', { ip: req.ip, path: req.path });
      return res.status(401).json({ success: false, message: 'Session expired. Please log in again.' });
    }
    if (error.name === 'JsonWebTokenError') {
      logSecurityEvent('INVALID_TOKEN_USED', { ip: req.ip, path: req.path, error: error.message });
      return res.status(401).json({ success: false, message: 'Invalid token. Please log in again.' });
    }
    logSecurityEvent('AUTHENTICATION_ERROR', { ip: req.ip, error: error.message });
    return res.status(500).json({ success: false, message: 'Authentication error. Please try again.' });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      logSecurityEvent('UNAUTHORIZED_ROLE_ACCESS', { userId: req.user._id, requiredRole: roles, actualRole: req.user.role, path: req.path });
      return res.status(403).json({ success: false, message: 'Access denied. Insufficient permissions.' });
    }
    next();
  };
};

export const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
    issuer: 'campus-lost-found',
    audience: 'campus-lost-found-client',
    algorithm: 'HS256'
  });
};

export const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
});