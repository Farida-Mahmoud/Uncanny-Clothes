const authService = require('../services/auth.Service');
const catchAsync = require('../utilities/catch-async.utility');
const AppError = require('../utilities/error.utility');

// Register
exports.registerUser = catchAsync(async (req, res, next) => {
  const { name, email, password, phoneNumber } = req.body;
  if (!name || !email || !password) {
    return next(new AppError('Please fill all fields', 400));
  }

  const exists = await authService.findByEmail(email);
  if (exists) return next(new AppError('User already exists', 400));

  const user = await authService.register({ name, email, password, phoneNumber });
  const token = authService.generateToken(user._id);

  res.status(201).json({
    success: true,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token
    }
  });
});

// Login
exports.loginUser = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) return next(new AppError('Please provide email and password', 400));

  const { user, token } = await authService.login(email, password);
  res.json({
    success: true,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token
    }
  });
});

// Get profile
exports.getMe = catchAsync(async (req, res) => {
  // request the user by auth middleware
  res.json({ success: true, data: req.user });
});
