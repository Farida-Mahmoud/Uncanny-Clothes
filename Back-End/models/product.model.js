const mongoose = require('mongoose');
const slugify = require('slugify');

const productSchema = new mongoose.Schema(
  {
    title: { 
      type: String, 
      required: [true, 'Product title is required'],
      trim: true,
      maxlength: [100, 'Title cannot be more than 100 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot be more than 2000 characters'],
    },
    price: { 
      type: Number, 
      required: [true, 'Product price is required'],
      min: [0, 'Price must be at least 0'],
      set: val => Math.round(val * 100) / 100, // Store prices with 2 decimal places
    },
    compareAtPrice: {
      type: Number,
      min: 0,
      validate: {
        validator: function(val) {
          // Compare at price must be greater than regular price if set
          return !val || val > this.price;
        },
        message: 'Compare at price must be greater than regular price',
      },
    },
    images: [{ 
      url: { type: String, required: true },
      altText: { type: String, default: '' },
      isDefault: { type: Boolean, default: false },
    }],
    category: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Category', 
      required: [true, 'Product category is required'] 
    },
    subcategory: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'SubCategory' 
    },
    brand: {
      type: String,
      trim: true,
    },
    sizes: [{
      name: { 
        type: String, 
        required: true,
        uppercase: true,
        minlength: 1,
        maxlength: 3,
        match: /^[A-Za-z]{1,3}$/,
        set: v => String(v || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0,3)
      },
      sku: { type: String, unique: true, sparse: true },
      stock: { type: Number, default: 0, min: 0 },
      price: { type: Number, min: 0 },
    }],
    colors: [{
      name: { type: String, required: true },
      code: { type: String, required: true }, 
    }],
    stock: { 
      type: Number, 
      default: 0, 
      min: [0, 'Stock cannot be negative'],
      required: true,
    },
    sku: {
      type: String,
      unique: true,
      sparse: true,
      uppercase: true,
      trim: true,
    },
    weight: {
      value: { type: Number, min: 0 },
      unit: { type: String, enum: ['g', 'kg', 'lb', 'oz'], default: 'g' },
    },
    dimensions: {
      length: { type: Number, min: 0 },
      width: { type: Number, min: 0 },
      height: { type: Number, min: 0 },
      unit: { type: String, enum: ['cm', 'in'], default: 'cm' },
    },
    isActive: { 
      type: Boolean, 
      default: true,
      index: true,
    },
    isFeatured: { type: Boolean, default: false },
    tags: [{ type: String, trim: true }],
    ratingsAverage: {
      type: Number,
      default: 0,
      min: [0, 'Rating must be at least 0'],
      max: [5, 'Rating cannot be more than 5'],
      set: val => Math.round(val * 10) / 10, // 1 decimal place
    },
    ratingsQuantity: {
      type: Number,
      default: 0,
    },
    sold: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Create slug from title before saving
productSchema.pre('save', function(next) {
  if (this.isModified('title')) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }
  next();
});

// Virtual for product URL
productSchema.virtual('url').get(function() {
  return `/products/${this.slug || this._id}`;
});

// Virtual for first/default image
productSchema.virtual('mainImage').get(function() {
  const defaultImg = this.images.find(img => img.isDefault) || this.images[0];
  return defaultImg?.url || '/images/default-product.jpg';
});

// Check if product is in stock
productSchema.methods.inStock = function(quantity = 1) {
  return this.stock >= quantity;
};

// Decrease stock when an order is placed
productSchema.methods.decreaseStock = async function(quantity) {
  if (this.stock >= quantity) {
    this.stock -= quantity;
    this.sold += quantity;
    await this.save();
    return true;
  }
  return false;
};

// Increase stock (for returns/cancellations)
productSchema.methods.increaseStock = async function(quantity) {
  this.stock += quantity;
  this.sold = Math.max(0, this.sold - quantity);
  await this.save();
};

// Indexes for better query performance
productSchema.index({ title: 'text', description: 'text' });
productSchema.index({ price: 1, ratingsAverage: -1 });
productSchema.index({ category: 1, subcategory: 1 });

// Query middleware to filter out inactive products by default
productSchema.pre(/^find/, function(next) {
  try {
    const opts = typeof this.getOptions === 'function' ? this.getOptions() : this.options || {};
    if (opts.includeInactive !== true) {
      this.find({ isActive: { $ne: false } });
    }
  } catch (e) {
    this.find({ isActive: { $ne: false } });
  }
  next();
});

// Virtual populate for reviews
productSchema.virtual('reviews', {
  ref: 'Review',
  foreignField: 'product',
  localField: '_id',
});

// Calculate ratings average on save of reviews
productSchema.statics.calcAverageRatings = async function(productId) {
  // Safely obtain the Review model if it exists; otherwise, skip aggregation
  const ReviewModel = (this.db && this.db.models && this.db.models.Review) || require('mongoose').models?.Review;
  if (!ReviewModel) {
    return; // No Review model registered; do not attempt aggregation
  }

  const stats = await ReviewModel.aggregate([
    { $match: { product: productId } },
    {
      $group: {
        _id: '$product',
        nRating: { $sum: 1 },
        avgRating: { $avg: '$rating' }
      }
    }
  ]);

  if (stats.length > 0) {
    await this.findByIdAndUpdate(productId, {
      ratingsQuantity: stats[0].nRating,
      ratingsAverage: stats[0].avgRating
    });
  } else {
    await this.findByIdAndUpdate(productId, {
      ratingsQuantity: 0,
      ratingsAverage: 4.5 // Default average if no reviews
    });
  }
};

// Call calcAverageRatings after save and remove of reviews
productSchema.post('save', function() {
  // this.constructor points to the model
  this.constructor.calcAverageRatings(this._id);
});

productSchema.post('remove', function() {
  // this.constructor points to the model
  this.constructor.calcAverageRatings(this._id);
});

// Ensure ratings are recalculated when a product is deleted via query helpers
productSchema.post('findOneAndDelete', function(doc) {
  if (doc) {
    doc.constructor.calcAverageRatings(doc._id);
  }
});

module.exports = mongoose.model('Product', productSchema);
