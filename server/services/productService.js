const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');

const toMeta = ({ total, page, limit }) => {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const hasMore = currentPage < totalPages;
  return { total, page: currentPage, limit, totalPages, hasMore };
};

const createSlug = (name, brand) => {
  const base = `${name || ''}-${brand || ''}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `product-${Date.now()}`;
};

const ensureCategory = async (categoryId) => {
  if (!categoryId) {
    const error = new Error('Danh mục là bắt buộc');
    error.statusCode = 400;
    throw error;
  }
  if (!mongoose.Types.ObjectId.isValid(categoryId)) {
    const error = new Error('Danh mục không hợp lệ');
    error.statusCode = 400;
    throw error;
  }
  const category = await Category.findById(categoryId);
  if (!category) {
    const error = new Error('Danh mục không tồn tại');
    error.statusCode = 400;
    throw error;
  }
  return category;
};

const productService = {
  async getProducts({ gender, category, page = 1, limit = 12 }) {
    const numericPage = Math.max(parseInt(page, 10) || 1, 1);
    const numericLimit = Math.max(parseInt(limit, 10) || 12, 1);
    const skip = (numericPage - 1) * numericLimit;

    const query = {};
    if (gender) {
      query['attributes.gender'] = gender;
    }
    if (category && mongoose.Types.ObjectId.isValid(category)) {
      query.category = category;
    }

    const [total, data] = await Promise.all([
      Product.countDocuments(query),
      Product.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(numericLimit)
        .populate('category')
        .lean()
    ]);

    return {
      meta: toMeta({ total, page: numericPage, limit: numericLimit }),
      data
    };
  },

  async getProductById(id) {
    return Product.findById(id).populate('category').lean();
  },

  async createProduct(productData) {
    const { categoryId, ...payload } = productData;
    const name = productData.name.trim();
    const brand = productData.attributes?.brand;
    const category = await ensureCategory(categoryId);
    const product = await Product.create({
      ...payload,
      name,
      description: productData.description,
      attributes: productData.attributes,
      images: productData.images,
      slug: createSlug(name, brand),
      category: category._id,
      isActive: productData.isActive !== undefined ? productData.isActive : true
    });
    const populated = await product.populate('category');
    return populated.toObject();
  },

  async updateProduct(id, updates) {
    const current = await Product.findById(id);
    if (!current) {
      return null;
    }

    const updateDoc = { ...updates };
    if (updates.attributes) {
      Object.entries(updates.attributes).forEach(([key, value]) => {
        updateDoc[`attributes.${key}`] = value;
      });
      delete updateDoc.attributes;
    }

    if (updates.categoryId) {
      const category = await ensureCategory(updates.categoryId);
      updateDoc.category = category._id;
      delete updateDoc.categoryId;
    }

    const nextName = updates.name ? updates.name.trim() : current.name;
    const nextBrand = updates.attributes?.brand || current.attributes.brand;
    updateDoc.slug = createSlug(nextName, nextBrand);

    const updated = await Product.findByIdAndUpdate(
      id,
      { $set: updateDoc },
      { new: true, runValidators: true }
    ).populate('category').lean();

    return updated;
  }
};

module.exports = productService;

