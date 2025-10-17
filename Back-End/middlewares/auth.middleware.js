// Back-End/middlewares/auth.middleware.js
const jwt = require('jsonwebtoken');
const AppError = require('../utilities/error.utility');
const User = require('../models/user.model');
const logger = require('../utilities/logger.utility');

module.exports = async (req, res, next) => {
  try {
    const auth = req.headers.authorization || '';
    if (!auth.startsWith('Bearer ')) {
      logger.error('Not authorized, no token provided');
      return next(new AppError('Not authorized, no token provided', 401));
    }
    const token = auth.split(' ')[1];

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id);
    if (!user) {
      logger.error('Not authorized, user no longer exists');
      return next(new AppError('User no longer exists', 401));
    }

    req.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
    next();
  } catch (err) {
    logger.error('Invalid or expired token');
    next(new AppError('Invalid or expired token', 401));
  }
};
