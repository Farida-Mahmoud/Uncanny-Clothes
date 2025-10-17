const productService = require('../services/product.Service');
const Product = require('../models/product.model');
const catchAsync = require('../utilities/catch-async.utility');
const AppError = require('../utilities/error.utility');
const { buildProductFilter, buildSort, buildSelect, buildPagination } = require('../utilities/query.utility');

// Create product (admin)
exports.createProduct = catchAsync(async (req, res, next) => {
  const body = req.body || {};
  const files = Array.isArray(req.files) ? req.files : [];
  const data = { ...body };
  if (body.name && !body.title) data.title = body.name;
  if (body.details && !body.description) data.description = body.details;
  // Parse sizes if provided as JSON string in multipart
  if (typeof body.sizes === 'string') {
    try { data.sizes = JSON.parse(body.sizes); } catch (_) {}
  }
  if (files.length) {
    data.images = files.map(f => ({ url: `/uploads/${f.filename}` }));
  } else if (Array.isArray(body.images)) {
    data.images = body.images.map(u => ({ url: u }));
  }
  // Compute stock as sum of sizes when sizes present
  if (Array.isArray(data.sizes) && data.sizes.length) {
    const sum = data.sizes.reduce((acc, s) => acc + (Number(s?.stock) || 0), 0);
    data.stock = sum;
  }
  const product = await productService.createProduct(data);
  res.status(201).json({ success: true, data: product });
});

// Get products (filters/sort/select/pagination supported)
exports.getProducts = catchAsync(async (req, res) => {
  const filter = buildProductFilter(req.query);
  const sort = buildSort(req.query.sort);
  const select = buildSelect(req.query.fields);
  const { page, limit, skip } = buildPagination(req.query);

  const result = await productService.getProducts(filter, { page, limit, skip, sort, select });
  res.json({ success: true, ...result });
});

// Upload product image (admin)
exports.uploadProductImage = catchAsync(async (req, res, next) => {
  const id = req.params.id;
  if (!req.file) return next(new AppError('No image file uploaded', 400));

  const product = await Product.findById(id);
  if (!product) return next(new AppError('Product not found', 404));

  product.images = product.images || [];
  // Store relative path for serving via /uploads
  const relativePath = `/uploads/${req.file.filename}`;
  product.images.push({ url: relativePath });
  await product.save();

  res.status(201).json({ success: true, data: { image: relativePath, productId: id } });
});

// Get single product
exports.getProductById = catchAsync(async (req, res, next) => {
  const product = await productService.getProductById(req.params.id);
  if (!product) return next(new AppError('Product not found', 404));
  res.json({ success: true, data: product });
});

// Update product (admin)
exports.updateProduct = catchAsync(async (req, res, next) => {
  const id = req.params.id;
  const body = req.body || {};
  const files = Array.isArray(req.files) ? req.files : [];
  const data = { ...body };
  if (body.name && !body.title) data.title = body.name;
  if (body.details && !body.description) data.description = body.details;
  // Parse sizes if provided as JSON string in multipart
  if (typeof body.sizes === 'string') {
    try { data.sizes = JSON.parse(body.sizes); } catch (_) {}
  }

  if (files.length) {
    const product = await Product.findById(id);
    if (!product) return next(new AppError('Product not found', 404));
    const existing = Array.isArray(product.images) ? product.images : [];
    const added = files.map(f => ({ url: `/uploads/${f.filename}` }));
    data.images = [...existing, ...added];
  } else if (Array.isArray(body.images)) {
    data.images = body.images.map(u => (typeof u === 'string' ? { url: u } : u));
  }

  const updated = await productService.updateProduct(id, data);
  if (!updated) return next(new AppError('Product not found', 404));
  res.json({ success: true, data: updated });
});

// Delete product (admin)
exports.deleteProduct = catchAsync(async (req, res) => {
  await productService.deleteProduct(req.params.id);
  res.json({ success: true, message: 'Product deleted successfully' });
});
