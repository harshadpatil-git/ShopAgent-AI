const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  category_1: {
    type: String,
    required: true,
    index: true
  },
  category_2: {
    type: String,
    required: true,
    index: true
  },
  category_3: {
    type: String,
    index: true
  },
  title: {
    type: String,
    required: true
  },
  product_rating: {
    type: Number,
    default: 0
  },
  selling_price: {
    type: Number,
    default: 0
  },
  mrp: {
    type: Number,
    default: 0
  },
  discount_percent: {
    type: Number,
    default: 0
  },
  seller_name: {
    type: String,
    default: ''
  },
  seller_rating: {
    type: Number,
    default: 0
  },
  description: {
    type: String,
    default: ''
  },
  highlights: {
    type: String,
    default: ''
  },
  image_links: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Text index for search
productSchema.index({ title: 'text', description: 'text', highlights: 'text' });

module.exports = mongoose.model('Product', productSchema);
