const Category = require('../models/category.model');
const catchAsync = require('../utilities/catch-async.utility');
const AppError = require('../utilities/error.utility');

function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

// Create category (admin)
exports.createCategory = catchAsync(async (req, res, next) => {
  const { name } = req.body;
  if (!name) return next(new AppError('Name is required', 400));

  const exists = await Category.findOne({ name: name.trim() });
  if (exists) return next(new AppError('Category already exists', 400));

  const category = await Category.create({ name: name.trim(), slug: slugify(name) });
  res.status(201).json({ success: true, data: category });
});

// Get all categories
exports.getCategories = catchAsync(async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  res.json({ success: true, data: categories });
});

// Get single category
exports.getCategoryById = catchAsync(async (req, res, next) => {
  const category = await Category.findById(req.params.id);
  if (!category) return next(new AppError('Category not found', 404));
  res.json({ success: true, data: category });
});

// Update category (admin)
exports.updateCategory = catchAsync(async (req, res, next) => {
  const { name } = req.body;
  const category = await Category.findById(req.params.id);
  if (!category) return next(new AppError('Category not found', 404));

  if (name && name.trim() !== category.name) {
    const exists = await Category.findOne({ name: name.trim() });
    if (exists && String(exists._id) !== String(category._id)) {
      return next(new AppError('Category name already in use', 400));
    }
    category.name = name.trim();
    category.slug = slugify(name);
  }

  await category.save();
  res.json({ success: true, data: category });
});

// Delete category (admin)
exports.deleteCategory = catchAsync(async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Category deleted successfully' });
});

