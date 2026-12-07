const User = require('../models/userModel');
const AppError = require('../utils/AppError');
const {
  USER_COOKIE_NAME,
  ADMIN_COOKIE_NAME,
  verifyToken,
  clearAuthCookie,
} = require('../utils/jwt');

const extractToken = (req, cookieName) => {
  if (req.cookies && req.cookies[cookieName]) {
    return req.cookies[cookieName];
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
};

const protectUser = async (req, res, next) => {
  try {
    const token = extractToken(req, USER_COOKIE_NAME);
    if (!token) {
      return next(new AppError('Authentication required. Please log in.', 401, 'UNAUTHORIZED'));
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch {
      clearAuthCookie(res, USER_COOKIE_NAME);
      return next(new AppError('Session expired or invalid. Please log in again.', 401, 'TOKEN_INVALID'));
    }

    if (decoded.role !== 'user') {
      return next(new AppError('Invalid user session.', 401, 'UNAUTHORIZED'));
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user || user.isAdmin) {
      clearAuthCookie(res, USER_COOKIE_NAME);
      return next(new AppError('User account not found.', 401, 'UNAUTHORIZED'));
    }

    if (user.isBlocked) {
      clearAuthCookie(res, USER_COOKIE_NAME);
      return next(new AppError('Your account has been blocked by admin.', 403, 'USER_BLOCKED'));
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

const optionalUser = async (req, res, next) => {
  try {
    const token = extractToken(req, USER_COOKIE_NAME);
    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = verifyToken(token);
    if (decoded.role !== 'user') {
      req.user = null;
      return next();
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user || user.isAdmin || user.isBlocked) {
      if (user && user.isBlocked) clearAuthCookie(res, USER_COOKIE_NAME);
      req.user = null;
      return next();
    }

    req.user = user;
    next();
  } catch {
    req.user = null;
    next();
  }
};

const protectAdmin = async (req, res, next) => {
  try {
    const token = extractToken(req, ADMIN_COOKIE_NAME);
    if (!token) {
      return next(new AppError('Admin authentication required.', 401, 'ADMIN_UNAUTHORIZED'));
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch {
      clearAuthCookie(res, ADMIN_COOKIE_NAME);
      return next(new AppError('Admin session expired. Please log in again.', 401, 'TOKEN_INVALID'));
    }

    if (decoded.role !== 'admin') {
      return next(new AppError('Admin access required.', 403, 'FORBIDDEN'));
    }

    const admin = await User.findById(decoded.id).select('-password');
    if (!admin || !admin.isAdmin) {
      clearAuthCookie(res, ADMIN_COOKIE_NAME);
      return next(new AppError('Admin account not found.', 401, 'ADMIN_UNAUTHORIZED'));
    }

    req.admin = admin;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = {
  protectUser,
  optionalUser,
  protectAdmin,
};
