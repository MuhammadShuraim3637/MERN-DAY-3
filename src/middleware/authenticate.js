const jwt = require('jsonwebtoken');
const AppError = require('../utils/appError');

// Ye middleware har PROTECTED route pe lagta hai.
// Kaam: Authorization header se token nikalo, verify karo, req.user set karo.
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('No token provided. Please log in.', 401));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    req.user = decoded; // { userId, email, role }
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new AppError('Session expired. Please log in again.', 401));
    }
    return next(new AppError('Invalid token. Please log in again.', 401));
  }
};

// Bonus: role-based authorization (Day 5 mein discuss kiya tha)
const authorize = (...allowedRoles) => (req, res, next) => {
  if (!allowedRoles.includes(req.user.role)) {
    return next(new AppError("You don't have permission to perform this action", 403));
  }
  next();
};

module.exports = { authenticate, authorize };
