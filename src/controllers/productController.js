const mongoose = require('mongoose');
const Product = require('../models/Product');

exports.createProduct = async (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ success: false, error: { message: 'Request body must be a JSON object' } });
    }
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, data: product });
  } catch (error) { next(error); }
};

exports.getProducts = async (_req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: products.length, data: products });
  } catch (error) { next(error); }
};

exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, error: { message: 'Product not found' } });
    res.status(200).json({ success: true, data: product });
  } catch (error) { next(error); }
};

exports.updateProduct = async (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ success: false, error: { message: 'Request body must be a JSON object' } });
    }
    if (!Object.keys(req.body).length) return res.status(400).json({ success: false, error: { message: 'Request body must contain at least one field' } });
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true, context: 'query' });
    if (!product) return res.status(404).json({ success: false, error: { message: 'Product not found' } });
    res.status(200).json({ success: true, data: product });
  } catch (error) { next(error); }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, error: { message: 'Product not found' } });
    res.status(200).json({ success: true, message: 'Product deleted', data: product });
  } catch (error) { next(error); }
};

exports.ensureValidId = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, error: { message: 'Invalid product ID' } });
  next();
};
