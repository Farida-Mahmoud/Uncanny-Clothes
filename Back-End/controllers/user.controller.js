const User = require('../models/user.model');
const catchAsync = require('../utilities/catch-async.utility');
const AppError = require('../utilities/error.utility');

// Get all users (admin)
exports.getAllUsers = catchAsync(async (req, res) => {
  const users = await User.find().select('-password');
  res.json({ success: true, data: users });
});

// Get user by id
exports.getUserById = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) return next(new AppError('User not found', 404));
  res.json({ success: true, data: user });
});

// Update user
exports.updateUser = catchAsync(async (req, res, next) => {
  const { name, email, phoneNumber, role } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) return next(new AppError('User not found', 404));
  user.name = name || user.name;
  user.email = email || user.email;
  user.phoneNumber = phoneNumber || user.phoneNumber;
  if (role) user.role = role;
  await user.save();
  res.json({ success: true, message: 'User updated successfully', data: user });
});

// Delete user
exports.deleteUser = catchAsync(async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'User deleted successfully' });
});
