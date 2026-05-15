import { User } from '../models/User.js';
import { generateToken, getCookieOptions } from '../middleware/auth.js';
import { sanitizeInput } from '../utils/sanitizer.js';
import { logSecurityEvent } from '../utils/logger.js';

export const register = async (req, res, next) => {
  try {
    const { name, email, password, studentId } = req.body;
    const userExists = await User.findOne({ email: email.toLowerCase().trim() });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    const sanitizedName = sanitizeInput(name);
    const sanitizedStudentId = studentId ? sanitizeInput(studentId) : undefined;

    const user = await User.create({
      name: sanitizedName,
      email: email.toLowerCase().trim(),
      password,
      studentId: sanitizedStudentId
    });

    const token = generateToken(user._id);
    res.cookie('token', token, getCookieOptions());

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase().trim() })
      .select('+password +failedLoginAttempts +lockUntil');

    if (!user) {
      logSecurityEvent('LOGIN_FAILED_USER_NOT_FOUND', { ip: req.ip, email: email.toLowerCase().trim() });
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (user.isLocked()) {
      const remainingTime = Math.ceil((user.lockUntil - Date.now()) / 1000 / 60);
      logSecurityEvent('LOGIN_ATTEMPT_LOCKED_ACCOUNT', { ip: req.ip, email: email.toLowerCase().trim(), remainingMinutes: remainingTime });
      return res.status(423).json({ success: false, message: `Account locked. Try again in ${remainingTime} minutes.`, lockoutMinutes: remainingTime });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      await user.incrementLoginAttempts();
      logSecurityEvent('LOGIN_FAILED_WRONG_PASSWORD', { ip: req.ip, email: email.toLowerCase().trim(), attempts: user.failedLoginAttempts + 1 });
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (user.failedLoginAttempts > 0) {
      await user.updateOne({ $set: { failedLoginAttempts: 0 }, $unset: { lockUntil: 1 } });
    }

    const token = generateToken(user._id);
    res.cookie('token', token, getCookieOptions());

    res.status(200).json({
      success: true,
      message: 'Login successful',
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    res.cookie('token', 'none', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', expires: new Date(Date.now() + 10 * 1000), path: '/' });
    res.cookie('csrfToken', 'none', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', expires: new Date(Date.now() + 10 * 1000), path: '/' });
    res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};