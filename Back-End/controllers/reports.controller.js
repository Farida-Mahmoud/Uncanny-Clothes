const Order = require('../models/order.model');
const User = require('../models/user.model');
const catchAsync = require('../utilities/catch-async.utility');

exports.getSalesReport = catchAsync(async (req, res) => {
  const sales = await Order.aggregate([
    { $match: { status: 'accepted' } },
    { $group: { _id: null, totalSales: { $sum: '$total' }, count: { $sum: 1 } } }
  ]);
  res.json({ success: true, data: sales[0] || { totalSales: 0, count: 0 } });
});

exports.getProductReport = catchAsync(async (req, res) => {
  const topProducts = await Order.aggregate([
    { $unwind: '$items' },
    { $group: { _id: '$items.product', qtySold: { $sum: '$items.qty' } } },
    { $sort: { qtySold: -1 } },
    { $limit: 5 }
  ]);
  res.json({ success: true, data: topProducts });
});

// GET /api/reports/users
exports.getUserReport = catchAsync(async (req, res) => {
  const totalUsers = await User.countDocuments();
  const adminCount = await User.countDocuments({ role: 'admin' });
  const userCount = totalUsers - adminCount;
  res.json({ success: true, data: { totalUsers, adminCount, userCount } });
});
