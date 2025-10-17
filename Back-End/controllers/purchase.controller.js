const Order = require('../models/order.model');
const Product = require('../models/product.model');
const catchAsync = require('../utilities/catch-async.utility');
const AppError = require('../utilities/error.utility');

// Create order (checkout)
exports.createOrder = catchAsync(async (req, res, next) => {
  const { items, shippingAddress, paymentMethod, name, email, phoneNumber, address, country, city, area, postalCode } = req.body;
  if (!items || !Array.isArray(items) || items.length === 0) {
    return next(new AppError('Order must include at least one item', 400));
  }

  let total = 0;
  const normalizedItems = [];
  // Validate and decrement stock
  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product) return next(new AppError('Product not found', 404));
    const qty = Math.max(1, Number(item.qty) || 1);
    const unitPrice = Number(item.price) || Number(product.price) || 0;

    // If product has sizes and a size is provided, decrement that size's stock
    if (Array.isArray(product.sizes) && product.sizes.length && item.size) {
      const idx = product.sizes.findIndex((s) => (s?.name || '').toLowerCase() === String(item.size).toLowerCase());
      if (idx === -1) return next(new AppError(`Selected size not available for ${product.title}`, 400));
      if ((product.sizes[idx].stock || 0) < qty) return next(new AppError(`Insufficient stock for ${product.title} size ${item.size}`, 400));
      product.sizes[idx].stock = Math.max(0, (product.sizes[idx].stock || 0) - qty);
      // Recompute global stock as sum of sizes
      product.stock = product.sizes.reduce((acc, s) => acc + (Number(s?.stock) || 0), 0);
    } else {
      if (product.stock < qty) return next(new AppError(`Insufficient stock for ${product.title}`, 400));
      product.stock -= qty;
    }
    await product.save();
    total += unitPrice * qty;
    normalizedItems.push({ product: product._id, qty, price: unitPrice, size: item.size || null });
  }

  const shippingFee = paymentMethod === 'cash' ? 25 : 0;
  total += shippingFee;

  const order = await Order.create({
    user: req.user ? req.user._id : undefined,
    email: email || undefined,
    name: name || undefined,
    phoneNumber: phoneNumber || undefined,
    address: address || undefined,
    items: normalizedItems,
    shippingAddress: shippingAddress || {
      label: address || '',
      street: address || '',
      city: city || '',
      zip: postalCode || '',
      country: country || ''
    },
    paymentMethod,
    shippingFee,
    total,
    status: 'pending'
  });

  res.status(201).json({ success: true, data: order });
});

// Get current user's orders
exports.getMyOrders = catchAsync(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).populate('items.product');
  res.json({ success: true, data: orders });
});

// Get all orders (admin)
exports.getAllOrders = catchAsync(async (req, res) => {
  const orders = await Order.find().populate('user items.product');
  res.json({ success: true, data: orders });
});

// Public lookup by email or phone for guest users to see their orders
exports.lookupOrders = catchAsync(async (req, res, next) => {
  const email = String(req.query.email || '').trim();
  const phone = String(req.query.phone || '').trim();
  if (!email && !phone) return next(new AppError('Email or phone is required', 400));
  const filter = { $or: [] };
  if (email) filter.$or.push({ email });
  if (phone) filter.$or.push({ phoneNumber: phone });
  const list = await Order.find(filter).sort({ createdAt: -1 }).limit(25).populate('items.product');
  res.json({ success: true, data: list });
});

// Get order by ID (admin)
exports.getOrderById = catchAsync(async (req, res, next) => {
  const order = await Order.findById(req.params.id).populate('user items.product');
  if (!order) return next(new AppError('Order not found', 404));
  // Allow only owner or admin
  const isOwner = order.user && order.user._id && order.user._id.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    return next(new AppError('Not authorized to access this order', 403));
  }
  res.json({ success: true, data: order });
});

// Cancel order
exports.cancelOrder = catchAsync(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order) return next(new AppError('Order not found', 404));
  // Allow only owner or admin
  const isOwner = order.user && order.user.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    return next(new AppError('Not authorized to cancel this order', 403));
  }
  if (order.status === 'shipped') return next(new AppError('Cannot cancel shipped orders', 400));

  order.status = 'cancelled';
  order.cancelledBy = req.user.role === 'admin' ? 'admin' : 'user';
  order.cancelReason = req.body.reason || '';
  await order.save();

  // Restore stock
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.qty } });
  }

  res.json({ success: true, message: 'Order cancelled successfully', data: order });
});

// Update order status (admin)
exports.updateOrderStatus = catchAsync(async (req, res, next) => {
  const { status } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return next(new AppError('Order not found', 404));
  order.status = status;
  await order.save();
  res.json({ success: true, data: order });
});

// Mark order as paid
exports.markOrderPaid = catchAsync(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order) return next(new AppError('Order not found', 404));
  // Allow only owner or admin
  const isOwner = order.user && order.user.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    return next(new AppError('Not authorized to update payment for this order', 403));
  }
  order.paymentStatus = 'paid';
  await order.save();
  res.json({ success: true, message: 'Payment recorded', data: order });
});
