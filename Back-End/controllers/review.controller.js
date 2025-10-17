const Review = require('../models/review.model');
const Product = require('../models/product.model');
const catchAsync = require('../utilities/catch-async.utility');
const AppError = require('../utilities/error.utility');

// GET /api/reviews?product=<id>
exports.list = catchAsync(async (req, res) => {
  const filter = {};
  if (req.query.product) filter.product = req.query.product;
  const reviews = await Review.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, data: reviews });
});

// POST /api/reviews (auth user)
exports.create = catchAsync(async (req, res, next) => {
  const { product, rating, comment, name } = req.body || {};
  if (!product) return next(new AppError('product is required', 400));
  if (!rating) return next(new AppError('rating is required', 400));
  if (!comment) return next(new AppError('comment is required', 400));
  const payload = {
    product,
    rating: Number(rating),
    comment: String(comment),
    name: String(name || (req.user && req.user.name) || 'Anonymous')
  };
  if (req.user && req.user._id) payload.user = req.user._id;
  const r = await Review.create(payload);
  // Recalculate product ratings if method exists
  if (Product && typeof Product.calcAverageRatings === 'function') {
    await Product.calcAverageRatings(product);
  }
  res.status(201).json({ success: true, data: r });
});

// DELETE /api/reviews/:id (admin)
exports.remove = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const review = await Review.findById(id);
  if (!review) return next(new AppError('Review not found', 404));
  await review.deleteOne();
  if (Product && typeof Product.calcAverageRatings === 'function') {
    await Product.calcAverageRatings(review.product);
  }
  res.json({ success: true, message: 'Review deleted' });
});
