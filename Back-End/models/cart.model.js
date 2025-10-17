const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    qty: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true },
    name: { type: String },
    image: { type: String }
  }],
  total: { type: Number, default: 0 },
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  timestamps: true
});

// Virtual for total price
schema.virtual('totalPrice').get(function() {
  return this.items.reduce((total, item) => total + (item.price * item.qty), 0);
});

// Update total before saving
schema.pre('save', function(next) {
  this.total = this.items.reduce((total, item) => total + (item.price * item.qty), 0);
  next();
});

module.exports = mongoose.model('Cart', schema);
