const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const StockHistory = require('../models/StockHistory');
const { protect, staffOrAdmin } = require('../middleware/auth');

// POST /api/stock/add — staff or admin
router.post('/add', protect, staffOrAdmin, async (req, res) => {
  try {
    const { productId, quantity, notes } = req.body;

    if (!productId || !quantity || parseInt(quantity) <= 0) {
      return res.status(400).json({ success: false, message: 'Please select a product and enter a valid quantity' });
    }

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    const previousQty = product.quantity;
    const newQty = previousQty + parseInt(quantity);

    product.quantity = newQty;
    await product.save();

    await StockHistory.create({
      product: productId,
      type: 'in',
      quantity: parseInt(quantity),
      previousQty,
      newQty,
      recordedBy: req.user._id,
      notes: notes || 'Stock added',
    });

    const io = req.app.get('io');
    io.emit('stockUpdated', {
      productId,
      productName: product.name,
      newQuantity: newQty,
    });

    res.json({ success: true, message: `Added ${quantity} units to "${product.name}". New quantity: ${newQty}` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/stock/history
router.get('/history', protect, async (req, res) => {
  try {
    const history = await StockHistory.find()
      .populate('product', 'name category')
      .populate('recordedBy', 'name')
      .sort({ date: -1 })
      .limit(200);
    res.json({ success: true, data: history });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
