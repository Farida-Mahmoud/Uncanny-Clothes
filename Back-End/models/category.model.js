const mongoose = require('mongoose');
const slugify = require('slugify');

const schema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  slug: { type: String, lowercase: true, unique: true },
  createdAt: { type: Date, default: Date.now }
});

schema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

module.exports = mongoose.model('Category', schema);
