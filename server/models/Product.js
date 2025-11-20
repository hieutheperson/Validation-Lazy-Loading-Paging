const mongoose = require('mongoose');

const attributeSchema = new mongoose.Schema({
  brand: { type: String, required: true, trim: true },
  gender: { type: String, required: true, trim: true },
  origin: { type: String, required: true, trim: true },
  concentration: { type: String, required: true, trim: true },
  style: { type: String, required: true, trim: true },
  scentGroup: { type: String, trim: true }
}, { _id: false });

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String },
  attributes: { type: attributeSchema, required: true },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  images: {
    type: [String],
    default: [],
    validate: {
      validator: (arr) => Array.isArray(arr) && arr.length > 0,
      message: 'Sản phẩm phải có ít nhất một ảnh'
    }
  },
  slug: { type: String, required: true, unique: true, trim: true },
  isActive: { type: Boolean, default: true },
}, {
  timestamps: true
});

productSchema.index({ slug: 1 }, { unique: true });

module.exports = mongoose.model('Product', productSchema);

