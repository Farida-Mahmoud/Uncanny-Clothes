 const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const connectDB = require('./config/database.config');
const logger = require('./utilities/logger.utility');
const AppError = require('./utilities/error.utility');
const authRoutes = require('./routes/auth.routes');
const { registerUser, loginUser } = require('./controllers/auth.controller');
const { registerRules, loginRules, validate } = require('./middlewares/user.validation');
const corsMiddleware = require('./middlewares/cors.middleware');
const errorMiddleware = require('./middlewares/error.middleware');
const auth = require('./middlewares/auth.middleware');
const userRoutes = require('./routes/users.routes');
const categoryRoutes = require('./routes/category.routes');
const productRoutes = require('./routes/product.routes');
const cartRoutes = require('./routes/cart.routes');
const subcategoryRoutes = require('./routes/subcategory.routes');
const faqRoutes = require('./routes/faq.routes');
const testimonialsRoutes = require('./routes/testimonials.routes');
const reviewRoutes = require('./routes/review.routes');
const orderRoutes = require('./routes/orders.routes');
const reportRoutes = require('./routes/report.routes');
const settingsRoutes = require('./routes/settings.routes');
const User = require('./models/user.model');
const logsRoutes = require('./routes/logs.routes');

const app = express();
app.use(express.json());

// Public auth endpoints (explicit, before global auth gate)
app.post('/api/auth/register', registerRules, validate, registerUser);
app.post('/api/auth/login', loginRules, validate, loginUser);

// Access log middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    logger.info(`${req.method} ${req.originalUrl} ${res.statusCode} - ${ms}ms`);
  });
  next();
});

// CORS
app.use(corsMiddleware);

// Require JWT on all routes except auth register/login and health (public)
app.use((req, res, next) => {
  // Always allow preflight
  if (req.method === 'OPTIONS') return next();

  const p = req.path.replace(/\/+$/, ''); // trim trailing slash
  const isAuthAny = p.startsWith('/api/auth');
  const isHealth = p === '/health';
  const isUploads = p.startsWith('/uploads/');
  const isTestimonials = p.startsWith('/api/testimonials');
  // Allow public GET for catalog endpoints
  const isPublicCatalogGet =
    req.method === 'GET' && (
      p.startsWith('/api/categories') ||
      p.startsWith('/api/products') ||
      p.startsWith('/api/subcategories') ||
      p.startsWith('/api/faqs')
    );
  if (isAuthAny || isHealth || isUploads || isTestimonials || isPublicCatalogGet) return next();
  return auth(req, res, next);
});

// Static files (uploads) - publicly accessible
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', app: process.env.APP_NAME || 'app' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/subcategories', subcategoryRoutes);
app.use('/api/faqs', faqRoutes);
app.use('/api/testimonials', testimonialsRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/logs', logsRoutes);

// 404 handler (must come after all routes)
app.use((req, res, next) => {
  next(new AppError(`Cannot find ${req.originalUrl} on this server`, 404));
});

// Global error handler (centralized)
app.use(errorMiddleware);

(async () => {
  await connectDB();
  // Seed a default admin if none exists
  try {
    const email = process.env.ADMIN_EMAIL || 'admin@example.com';
    const userByEmail = await User.findOne({ email }).select('+password');
    if (userByEmail) {
      let changed = false;
      if (userByEmail.role !== 'admin') {
        userByEmail.role = 'admin';
        changed = true;
      }
      if (process.env.ADMIN_PASSWORD) {
        userByEmail.password = process.env.ADMIN_PASSWORD;
        changed = true;
      }
      if (changed) {
        await userByEmail.save();
        logger.info(`Elevated existing user to admin: ${email}${process.env.ADMIN_PASSWORD ? ' (password reset)' : ''}`);
      } else {
        logger.info(`Admin user already present: ${email}`);
      }
    } else {
      const existingAdmins = await User.countDocuments({ role: 'admin' });
      if (existingAdmins === 0) {
        const name = process.env.ADMIN_NAME || 'Admin';
        const phoneNumber = process.env.ADMIN_PHONE || '+10000000000';
        const password = process.env.ADMIN_PASSWORD || 'StrongP@ssw0rd1!';
        const admin = new User({ name, email, phoneNumber, password, role: 'admin' });
        await admin.save();
        logger.info(`Seeded default admin account: ${email}`);
      }
    }
  } catch (e) {
    logger.error(`Failed to seed admin: ${e.message}`);
  }
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    logger.info(`Server running on port ${port} (${process.env.NODE_ENV || 'development'})`);
  });
})();
