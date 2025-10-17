const AppError = require('../utilities/error.utility');
const logger = require('../utilities/logger.utility');

const errorMiddleware = (err, req, res, next) => {
  logger.error(err.message);

  const statusCode = err.statusCode || res.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Server Error',
  });
};

module.exports = errorMiddleware;
