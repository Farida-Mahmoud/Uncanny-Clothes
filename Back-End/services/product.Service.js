const Product = require('../models/product.model');
const AppError = require('../utilities/error.utility');
const logger = require('../utilities/logger.utility');

class ProductService {
  async createProduct(data) {
    const product = new Product(data);
    await product.save();
    logger.info(`Product created: ${product.title || product.name}`);
    return product;
  }

  async getProducts(filter = {}, options = {}) {
    const {
      page = 1,
      limit = 10,
      skip = (page - 1) * limit,
      sort = { createdAt: -1 },
      select = null,
    } = options;

    const [data, total] = await Promise.all([
      Product.find(filter)
        .select(select || undefined)
        .populate('category subcategory')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Product.countDocuments(filter),
    ]);

    const transformed = data.map(doc => doc.toObject());

    const totalPages = Math.ceil(total / limit) || 1;
    return { data: transformed, total, page, limit, totalPages };
  }

  async getProductById(id) {
    const product = await Product.findById(id).populate('category subcategory');
    if (!product) throw new AppError('Product not found', 404);
    return product.toObject();
  }

  async updateProduct(id, data) {
    const product = await Product.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    if (!product) throw new AppError('Product not found', 404);
    logger.info(`Product updated: ${id}`);
    return product;
  }

  async deleteProduct(id) {
    const product = await Product.findByIdAndDelete(id);
    if (!product) throw new AppError('Product not found', 404);
    logger.info(`Product deleted: ${id}`);
    return product;
  }

}

module.exports = new ProductService();
