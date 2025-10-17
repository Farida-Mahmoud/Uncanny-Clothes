const { body, param, validationResult } = require('express-validator');
const cartService = require('../services/cart.Service');
const catchAsync = require('../utilities/catch-async.utility');
const AppError = require('../utilities/error.utility');

// Validation middleware
exports.validateAddToCart = [
  body('productId').isMongoId().withMessage('Invalid product ID'),
  body('qty')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1')
    .toInt(),
];

exports.validateUpdateQty = [
  param('productId').isMongoId().withMessage('Invalid product ID'),
  body('qty')
    .isInt({ min: 0 })
    .withMessage('Quantity must be a positive number')
    .toInt(),
];

// Resolve user ID from request
function resolveUserId(req) {
  return req.user?._id || req.params.userId || req.body.userId;
}

// Get cart
// GET /api/cart
// Private
// Returns the user's cart with populated product details
exports.getCart = catchAsync(async (req, res) => {
  const userId = resolveUserId(req);
  if (!userId) {
    throw new AppError('User not identified', 401);
  }

  const cart = await cartService.getCart(userId);
  res.json({ success: true, data: cart });
});

// Add item to cart
// POST /api/cart/items
// Private
// Adds a product to the cart or updates quantity if already in cart
exports.addItem = catchAsync(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new AppError(errors.array()[0].msg || 'Invalid input', 400);
  }
  const userId = resolveUserId(req);
  const { productId, qty = 1 } = req.body;
  
  if (!userId) {
    throw new AppError('User not identified', 401);
  }

  const cart = await cartService.addToCart(userId, productId, qty);
  res.status(201).json({ success: true, data: cart });
});

// Update item quantity
// PATCH /api/cart/items/:productId
// Private
// Updates the quantity of a product in the cart
exports.updateItemQty = catchAsync(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new AppError(errors.array()[0].msg || 'Invalid input', 400);
  }
  const userId = resolveUserId(req);
  const { productId } = req.params;
  const { qty } = req.body;
  
  if (!userId) {
    throw new AppError('User not identified', 401);
  }

  const cart = await cartService.updateItemQty(userId, productId, qty);
  res.json({ success: true, data: cart });
});

// Remove item from cart
// DELETE /api/cart/items/:productId
// Private
// Removes a product from the cart
exports.removeItem = catchAsync(async (req, res) => {
  const userId = resolveUserId(req);
  const { productId } = req.params;
  
  if (!userId) {
    throw new AppError('User not identified', 401);
  }

  const cart = await cartService.removeFromCart(userId, productId);
  res.json({ success: true, data: cart });
});

// Clear cart
// DELETE /api/cart
// Private
// Removes all items from the cart
exports.clearCart = catchAsync(async (req, res) => {
  const userId = resolveUserId(req);
  if (!userId) {
    throw new AppError('User not identified', 401);
  }

  const cart = await cartService.clearCart(userId);
  res.json({ success: true, data: cart });
});

