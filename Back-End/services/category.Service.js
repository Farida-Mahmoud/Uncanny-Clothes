const Category = require('../models/category.model');
const SubCategory = require('../models/subcategory.model');
const AppError = require('../utilities/error.utility');
const logger = require('../utilities/logger.utility');

class CategoryService {
  async createCategory(data) {
    const category = new Category(data);
    await category.save();
    logger.info(`Category created: ${category.name}`);
    return category;
  }

  async getCategories() {
    return await Category.find();
  }

  async createSubCategory(data) {
    const subcategory = new SubCategory(data);
    await subcategory.save();
    logger.info(`SubCategory created: ${subcategory.name}`);
    return subcategory;
  }

  async getSubCategories(categoryId) {
    const subcategories = await SubCategory.find({ category: categoryId });
    if (!subcategories || subcategories.length === 0) throw new AppError('No subcategories found', 404);
    return subcategories;
  }
}

module.exports = new CategoryService();
