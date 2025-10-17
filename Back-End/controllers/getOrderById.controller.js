const catchAsync = require('../utilities/catch-async.utility');
const AppError = require('../utilities/error.utility');
const orderService = require('../services/order.service');

exports.getOrderByID = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const order = await orderService.getOrderByID(id);

  if (!order) {
    return next(new AppError('Order not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      order,
    },
  });
});
