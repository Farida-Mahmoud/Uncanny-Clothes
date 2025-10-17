const Cart = require('../models/cart.model');
const Product = require('../models/product.model');
const AppError = require('../utilities/error.utility');
const logger = require('../utilities/logger.utility');

class CartService {
  async getCart(userId) {
    const cart = await Cart.findOne({ user: userId })
      .populate({
        path: 'items.product',
        select: 'title price images stock slug'
      });
    
    if (!cart) {
      return await Cart.create({ user: userId, items: [] });
    }
    
    // Ensure all items have the latest prices and are in stock
    await this.refreshCartPrices(cart);
    return cart;
  }

  async addToCart(userId, productId, qty = 1) {
    const product = await Product.findById(productId);
    if (!product) {
      throw new AppError('Product not found', 404);
    }

    // Check stock availability
    if (product.stock < qty) {
      throw new AppError(`Only ${product.stock} items available in stock`, 400);
    }

    let cart = await Cart.findOne({ user: userId });
    if (!cart) {
      cart = new Cart({ user: userId, items: [] });
    }

    const itemIndex = cart.items.findIndex(i => i.product.toString() === productId);
    
    if (itemIndex > -1) {
      // Check if updated quantity exceeds stock
      const newQty = cart.items[itemIndex].qty + qty;
      if (product.stock < newQty) {
        throw new AppError(`Cannot add more than ${product.stock} items to cart`, 400);
      }
      cart.items[itemIndex].qty = newQty;
    } else {
      cart.items.push({
        product: productId,
        qty,
        price: product.price,
        name: product.title,
        image: product.mainImage || product.images?.[0]?.url || ''
      });
    }

    cart.updatedAt = new Date();
    await cart.save();
    
    logger.info(`Cart updated for user ${userId}`);
    return this.getCart(userId); // Return populated cart
  }

  async updateItemQty(userId, productId, qty) {
    if (qty <= 0) {
      return this.removeFromCart(userId, productId);
    }

    const product = await Product.findById(productId);
    if (!product) {
      throw new AppError('Product not found', 404);
    }

    if (product.stock < qty) {
      throw new AppError(`Only ${product.stock} items available in stock`, 400);
    }

    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      throw new AppError('Cart not found', 404);
    }

    const itemIndex = cart.items.findIndex(i => i.product.toString() === productId);
    if (itemIndex === -1) {
      throw new AppError('Item not found in cart', 404);
    }

    cart.items[itemIndex].qty = qty;
    cart.items[itemIndex].price = product.price; // Update price in case it changed
    cart.updatedAt = new Date();
    
    await cart.save();
    return this.getCart(userId);
  }

  async removeFromCart(userId, productId) {
    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      throw new AppError('Cart not found', 404);
    }

    const initialLength = cart.items.length;
    cart.items = cart.items.filter(i => i.product.toString() !== productId);
    
    if (cart.items.length === initialLength) {
      throw new AppError('Item not found in cart', 404);
    }

    cart.updatedAt = new Date();
    await cart.save();
    
    logger.info(`Product removed from cart of user ${userId}`);
    return this.getCart(userId);
  }

  async clearCart(userId) {
    const cart = await Cart.findOneAndUpdate(
      { user: userId },
      { items: [], updatedAt: new Date() },
      { new: true, runValidators: true }
    );
    
    if (!cart) {
      return await Cart.create({ user: userId, items: [] });
    }
    
    logger.info(`Cart cleared for user ${userId}`);
    return cart;
  }

  // Helper method to refresh cart prices from product catalog
  async refreshCartPrices(cart) {
    if (!cart) return;
    
    let needsUpdate = false;
    const productIds = cart.items.map(item => item.product._id || item.product);
    const products = await Product.find({ _id: { $in: productIds } });
    
    const productMap = new Map(products.map(p => [p._id.toString(), p]));
    
    for (const item of cart.items) {
      const product = productMap.get(item.product._id?.toString() || item.product.toString());
      
      if (!product) {
        // Product no longer exists, remove from cart
        cart.items = cart.items.filter(i => 
          (i.product._id?.toString() || i.product.toString()) !== 
          (item.product._id?.toString() || item.product.toString())
        );
        needsUpdate = true;
        continue;
      }
      
      // Update price if it changed
      if (item.price !== product.price) {
        item.price = product.price;
        needsUpdate = true;
      }
      
      // Ensure we don't exceed available stock
      if (item.qty > product.stock) {
        item.qty = product.stock;
        needsUpdate = true;
      }
    }
    
    if (needsUpdate) {
      cart.updatedAt = new Date();
      await cart.save();
    }
    
    return cart;
  }
}

module.exports = new CartService();
