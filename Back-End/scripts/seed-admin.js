require('dotenv').config();
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');

async function run() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('MONGO_URI is not set in .env');
    process.exit(1);
  }
  await mongoose.connect(uri);
  try {
    const email = process.env.ADMIN_EMAIL || 'admin@local.dev';
    const password = process.env.ADMIN_PASSWORD || 'Admin123!';

    let user = await User.findOne({ email }).select('+password');
    if (!user) {
      user = new User({
        name: 'Super Admin',
        email,
        phoneNumber: '0000000000',
        role: 'admin',
        password,
      });
      await user.save();
      console.log(`[seed-admin] Created admin user: ${email}`);
    } else if (user.role !== 'admin') {
      user.role = 'admin';
      await user.save();
      console.log(`[seed-admin] Promoted existing user to admin: ${email}`);
    } else {
      console.log(`[seed-admin] Admin user already exists: ${email}`);
    }

    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    console.log('--- Admin Credentials ---');
    console.log(`Email: ${email}`);
    console.log(`Password: ${process.env.ADMIN_PASSWORD || 'Admin123!'}`);
    console.log('--- Admin Bearer Token ---');
    console.log(token);
  } catch (e) {
    console.error('[seed-admin] Error:', e.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

run();
