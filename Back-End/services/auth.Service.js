const User = require('../models/user.model');
const jwt = require('jsonwebtoken');
const AppError = require('../utilities/error.utility');
const logger = require('../utilities/logger.utility');

class AuthService {
  async register(userData) {
    const user = new User(userData);
    await user.save();
    logger.info(`New user registered: ${user.email}`);
    return user;
  }

  async login(email, password) {
    const user = await User.findOne({ email }).select('+password');
    if (!user) throw new AppError('Invalid email or password', 401);

    const isMatch = await user.correctPassword(password, user.password);
    if (!isMatch) throw new AppError('Invalid email or password', 401);

    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    logger.info(`User logged in: ${user.email}`);
    return { user, token };
  }

  async getProfile(userId) {
    const profile = await User.findById(userId).select('-password');
    if (!profile) throw new AppError('User not found', 404);
    return profile;
  }
  
  async findByEmail(email) {
  return await User.findOne({ email });
}

generateToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN
  });
}

}

module.exports = new AuthService();
