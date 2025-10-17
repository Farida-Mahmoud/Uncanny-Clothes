const Testimonial = require('../models/testimonials.model');
const catchAsync = require('../utilities/catch-async.utility');
const AppError = require('../utilities/error.utility');

exports.createTestmonial = catchAsync(async (req, res, next) => {
  const { name, message, rating, image, isActive, product } = req.body;
  if (!name || !message) return next(new AppError('name and message are required', 400));

  const payload = { name: String(name).trim(), message: String(message).trim() };
  if (typeof rating !== 'undefined') payload.rating = rating;
  if (typeof image !== 'undefined') payload.image = image;
  if (typeof isActive !== 'undefined') payload.isActive = isActive;
  if (product) payload.product = product;

  const t = await Testimonial.create(payload);
  res.status(201).json({ success: true, data: t });
});

// Get testimonials (optional filters: isActive)
exports.getTestmonials = catchAsync(async (req, res) => {
  const filter = {};
  if (typeof req.query.isActive !== 'undefined') {
    filter.isActive = String(req.query.isActive) === 'true';
  }
  if (req.query.product) {
    filter.product = req.query.product;
  }
  const list = await Testimonial.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, data: list });
});

// Get single testimonial
exports.getTestmonialById = catchAsync(async (req, res, next) => {
  const t = await Testimonial.findById(req.params.id);
  if (!t) return next(new AppError('Testimonial not found', 404));
  res.json({ success: true, data: t });
});

// Update testimonial
exports.updateTestmonial = catchAsync(async (req, res, next) => {
  const { name, message, rating, image, isActive } = req.body;
  const t = await Testimonial.findById(req.params.id);
  if (!t) return next(new AppError('Testimonial not found', 404));

  if (name) t.name = name.trim();
  if (message) t.message = message.trim();
  if (typeof rating !== 'undefined') t.rating = rating;
  if (typeof image !== 'undefined') t.image = image;
  if (typeof isActive !== 'undefined') t.isActive = isActive;
  await t.save();
  res.json({ success: true, data: t });
});

// Delete testimonial
exports.deleteTestmonial = catchAsync(async (req, res) => {
  await Testimonial.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Testimonial deleted successfully' });
});

