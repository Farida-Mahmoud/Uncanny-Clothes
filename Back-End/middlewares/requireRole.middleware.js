const AppError = require('../utilities/error.utility');
const catchAsync = require('../utilities/catch-async.utility');

const requireRole = (...roles) => {
  return catchAsync((req, res, next) => {
    if (!req.user) {
      return next(new AppError('Not authorized, user not found', 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError('Access denied: insufficient role', 403));
    }

    next();
  });
};

module.exports = requireRole;
