const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const StockHistory = require('../models/StockHistory');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/products
router.get('/', protect, async (req, res) => {
  try {
    const products = await Product.find().populate('supplier', 'name').sort({ createdAt: -1 });
    res.json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/products/categories
router.get('/categories', protect, async (req, res) => {
  try {
    const categories = await Product.distinct('category');
    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/products/low-stock
router.get('/low-stock', protect, async (req, res) => {
  try {
    const products = await Product.find({ $expr: { $lte: ['$quantity', '$minStockLevel'] } })
      .populate('supplier', 'name')
      .sort({ quantity: 1 });
    res.json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/products/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('supplier', 'name');
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    const history = await StockHistory.find({ product: req.params.id })
      .populate('recordedBy', 'name')
      .sort({ date: -1 });

    res.json({ success: true, data: product, history });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/products — admin only
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { name, category, price, quantity, barcode, minStockLevel, supplier } = req.body;
    if (!name || !category || price === undefined) {
      return res.status(400).json({ success: false, message: 'Name, category, and price are required' });
    }

    const product = await Product.create({ name, category, price, quantity: quantity || 0, barcode, minStockLevel, supplier });

    // Record initial stock if quantity > 0
    if (quantity > 0) {
      await StockHistory.create({
        product: product._id,
        type: 'in',
        quantity,
        previousQty: 0,
        newQty: quantity,
        recordedBy: req.user._id,
        notes: 'Initial stock',
      });
    }

    const io = req.app.get('io');
    io.emit('productAdded', { productId: product._id, productName: product.name });

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/products/:id — admin only
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { name, category, price, barcode, minStockLevel, supplier } = req.body;
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { name, category, price, barcode, minStockLevel, supplier },
      { new: true, runValidators: true }
    ).populate('supplier', 'name');
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/products/:id — admin only
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, message: `Product "${product.name}" deleted` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
