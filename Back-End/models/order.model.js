const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  email: { type: String, trim: true },
  name: { type: String, trim: true },
  phoneNumber: { type: String, trim: true },
  address: { type: String, trim: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    qty: { type: Number, default: 1, min: 1 },
    price: { type: Number, required: true }, // unit price at time of order
    size: { type: String, trim: true, default: null },
  }],
  shippingAddress: {
    label: String,
    street: String,
    city: String,
    zip: String,
    country: String
  },
  paymentMethod: { type: String, enum: ['cash', 'card'], default: 'cash' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  status: {
    type: String,

    enum: [
      'pending', 'processing', 'preparing', 'shipped', 'received', 'accepted', 'rejected', 'cancelled',
      'product_process', 'order_pending', 'order_shipping', 'order_received'
    ],
    default: 'pending'
  },
  cancelledBy: { type: String, enum: ['user', 'admin'], default: null },
  cancelReason: String,
  shippingFee: { type: Number, default: 0, min: 0 },
  total: { type: Number, required: true, min: 0 },
}, { timestamps: true });

// Normalize legacy/alternate status values to a unified set when serializing
function normalizeStatus(raw, cancelledBy) {
  const s = String(raw || '').toLowerCase();
  if (!s) return 'pending';
  if (s === 'pending' || s === 'order_pending') return 'pending';
  if (s === 'processing' || s === 'accepted') return 'processing';
  if (s === 'preparing' || s === 'product_process') return 'preparing';
  if (s === 'shipped' || s === 'order_shipping') return 'shipped';
  if (s === 'received' || s === 'order_received') return 'received';
  if (s === 'rejected' || s === 'cancelled' || s === 'canceled') {
    const by = String(cancelledBy || '').toLowerCase();
    return by === 'user' ? 'canceled_by_customer' : 'canceled_by_admin';
  }
  return 'processing';
}

schema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.status = normalizeStatus(ret.status, ret.cancelledBy);
    return ret;
  }
});

schema.set('toObject', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.status = normalizeStatus(ret.status, ret.cancelledBy);
    return ret;
  }
});

module.exports = mongoose.model('Order', schema);
