const SubCategory = require('../models/subcategory.model');
const Category = require('../models/category.model');
const catchAsync = require('../utilities/catch-async.utility');
const AppError = require('../utilities/error.utility');

// Create subcategory (admin)
exports.createSubCategory = catchAsync(async (req, res, next) => {
  const { name, category } = req.body;
  if (!name || !category) return next(new AppError('name and category are required', 400));

  const parent = await Category.findById(category);
  if (!parent) return next(new AppError('Parent category not found', 404));

  const exists = await SubCategory.findOne({ name: name.trim(), category });
  if (exists) return next(new AppError('Subcategory already exists for this category', 400));

  const sub = await SubCategory.create({ name: name.trim(), category });
  res.status(201).json({ success: true, data: sub });
});

// Get subcategories (optionally by category)
exports.getSubCategories = catchAsync(async (req, res) => {
  const filter = {};
  if (req.query.category) filter.category = req.query.category;
  const subs = await SubCategory.find(filter).populate('category', 'name slug').sort({ name: 1 });
  res.json({ success: true, data: subs });
});

// Get single subcategory
exports.getSubCategoryById = catchAsync(async (req, res, next) => {
  const sub = await SubCategory.findById(req.params.id).populate('category', 'name slug');
  if (!sub) return next(new AppError('Subcategory not found', 404));
  res.json({ success: true, data: sub });
});

// Update subcategory (admin)
exports.updateSubCategory = catchAsync(async (req, res, next) => {
  const { name, category } = req.body;
  const sub = await SubCategory.findById(req.params.id);
  if (!sub) return next(new AppError('Subcategory not found', 404));

  if (category && String(category) !== String(sub.category)) {
    const parent = await Category.findById(category);
    if (!parent) return next(new AppError('Parent category not found', 404));
    sub.category = category;
  }
  if (name && name.trim() !== sub.name) {
    const exists = await SubCategory.findOne({ name: name.trim(), category: sub.category });
    if (exists && String(exists._id) !== String(sub._id)) {
      return next(new AppError('Subcategory name already in use for this category', 400));
    }
    sub.name = name.trim();
  }

  await sub.save();
  const populated = await SubCategory.findById(sub._id).populate('category', 'name slug');
  res.json({ success: true, data: populated });
});

// Delete subcategory (admin)
exports.deleteSubCategory = catchAsync(async (req, res) => {
  await SubCategory.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Subcategory deleted successfully' });
});

