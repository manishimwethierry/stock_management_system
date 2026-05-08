const express = require('express');
const router = express.Router();
const Sale = require('../models/Sale');
const Product = require('../models/Product');
const StockHistory = require('../models/StockHistory');
const { protect, staffOrAdmin } = require('../middleware/auth');

// GET /api/sales
router.get('/', protect, async (req, res) => {
  try {
    const { startDate, endDate, limit = 100 } = req.query;
    let query = {};

    if (startDate && endDate) {
      query.saleDate = {
        $gte: new Date(startDate),
        $lte: new Date(new Date(endDate).setHours(23, 59, 59, 999)),
      };
    }

    const sales = await Sale.find(query)
      .populate('product', 'name category')
      .populate('soldBy', 'name')
      .sort({ saleDate: -1 })
      .limit(parseInt(limit));

    res.json({ success: true, data: sales });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/sales — staff or admin
router.post('/', protect, staffOrAdmin, async (req, res) => {
  try {
    const { productId, quantitySold, notes } = req.body;

    if (!productId || !quantitySold || parseInt(quantitySold) <= 0) {
      return res.status(400).json({ success: false, message: 'Please select a product and enter a valid quantity' });
    }

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    const qty = parseInt(quantitySold);
    if (qty > product.quantity) {
      return res.status(400).json({
        success: false,
        message: `Not enough stock. Available: ${product.quantity}, Requested: ${qty}`,
      });
    }

    const previousQty = product.quantity;
    const newQty = previousQty - qty;
    const totalPrice = product.price * qty;

    // Update product quantity
    product.quantity = newQty;
    await product.save();

    // Create sale record
    const sale = await Sale.create({
      product: productId,
      quantitySold: qty,
      totalPrice,
      soldBy: req.user._id,
      notes: notes || '',
    });

    // Record stock history
    await StockHistory.create({
      product: productId,
      type: 'out',
      quantity: qty,
      previousQty,
      newQty,
      recordedBy: req.user._id,
      notes: notes || 'Sale recorded',
    });

    const io = req.app.get('io');
    io.emit('saleRecorded', {
      productId,
      productName: product.name,
      quantitySold: qty,
      totalPrice,
    });

    // Low stock alert
    if (newQty <= product.minStockLevel) {
      io.emit('lowStockAlert', {
        productId,
        productName: product.name,
        currentQty: newQty,
        minStockLevel: product.minStockLevel,
      });
    }

    const populated = await Sale.findById(sale._id)
      .populate('product', 'name category')
      .populate('soldBy', 'name');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
