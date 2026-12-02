const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Middleware to protect routes: Verifies the JWT Bearer token
 * and attaches the authenticated user to req.user (excluding password)
 */
const protect = async (req, res, next) => {
  let token;

  // Check for Authorization header starting with 'Bearer'
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Extract token from 'Bearer <token>'
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const jwtSecret = process.env.JWT_SECRET ||
        (process.env.NODE_ENV === 'production' ? null : 'fallback_secret_for_dev_only');
      if (!jwtSecret) {
        throw new Error('JWT_SECRET environment variable must be set in production');
      }
      const decoded = jwt.verify(token, jwtSecret);

      // Find user by ID from token payload and exclude password
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'User belonging to this token no longer exists',
        });
      }

      return next();
    } catch (error) {
      console.error('JWT Verification Error:', error.message);
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token invalid or expired',
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token provided',
    });
  }
};

/**
 * Role-Based Access Control Middleware: Authorizes only users with role === 'admin'
 */
const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  } else {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: Administrator privileges required',
    });
  }
};

module.exports = {
  protect,
  admin,
};
