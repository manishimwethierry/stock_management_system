const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Sale = require('../models/Sale');
const User = require('../models/User');
const Supplier = require('../models/Supplier');
const StockHistory = require('../models/StockHistory');
const { protect, adminOnly, staffOrAdmin } = require('../middleware/auth');

// GET /api/dashboard/admin
router.get('/admin', protect, adminOnly, async (req, res) => {
  try {
    const [totalProducts, totalUsers, totalSuppliers, totalSalesCount] = await Promise.all([
      Product.countDocuments(),
      User.countDocuments(),
      Supplier.countDocuments(),
      Sale.countDocuments(),
    ]);

    const stockValueAgg = await Product.aggregate([
      { $group: { _id: null, total: { $sum: { $multiply: ['$price', '$quantity'] } } } },
    ]);
    const totalStockValue = stockValueAgg[0]?.total || 0;

    const revenueAgg = await Sale.aggregate([
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]);
    const totalRevenue = revenueAgg[0]?.total || 0;

    const lowStockProducts = await Product.find({
      $expr: { $lte: ['$quantity', '$minStockLevel'] },
    })
      .populate('supplier', 'name')
      .sort({ quantity: 1 })
      .limit(10);

    const recentSales = await Sale.find()
      .populate('product', 'name category')
      .populate('soldBy', 'name')
      .sort({ saleDate: -1 })
      .limit(5);

    const recentActivity = await StockHistory.find()
      .populate('product', 'name')
      .populate('recordedBy', 'name')
      .sort({ date: -1 })
      .limit(5);

    const topProducts = await Sale.aggregate([
      { $group: { _id: '$product', totalSold: { $sum: '$quantitySold' }, totalRevenue: { $sum: '$totalPrice' } } },
      { $sort: { totalSold: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
      { $unwind: '$product' },
      { $project: { name: '$product.name', category: '$product.category', totalSold: 1, totalRevenue: 1 } },
    ]);

    // 7-day sales trend
    const salesTrend = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const start = new Date(d.setHours(0, 0, 0, 0));
      const end = new Date(d.setHours(23, 59, 59, 999));
      const agg = await Sale.aggregate([
        { $match: { saleDate: { $gte: start, $lte: end } } },
        { $group: { _id: null, revenue: { $sum: '$totalPrice' }, count: { $sum: 1 } } },
      ]);
      salesTrend.push({
        date: start.toLocaleDateString('en-US', { weekday: 'short' }),
        revenue: agg[0]?.revenue || 0,
        count: agg[0]?.count || 0,
      });
    }

    // Sales by category
    const salesByCategory = await Sale.aggregate([
      { $lookup: { from: 'products', localField: 'product', foreignField: '_id', as: 'product' } },
      { $unwind: '$product' },
      { $group: { _id: '$product.category', totalSales: { $sum: '$quantitySold' }, totalRevenue: { $sum: '$totalPrice' } } },
      { $sort: { totalRevenue: -1 } },
    ]);

    res.json({
      success: true,
      data: {
        stats: { totalProducts, totalUsers, totalSuppliers, totalSalesCount, totalStockValue, totalRevenue },
        lowStockProducts,
        recentSales,
        recentActivity,
        topProducts,
        salesTrend,
        salesByCategory,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/dashboard/staff
router.get('/staff', protect, staffOrAdmin, async (req, res) => {
  try {
    const recentSales = await Sale.find({ soldBy: req.user._id })
      .populate('product', 'name category')
      .sort({ saleDate: -1 })
      .limit(5);

    const myTotalSales = await Sale.countDocuments({ soldBy: req.user._id });
    const myRevenueAgg = await Sale.aggregate([
      { $match: { soldBy: req.user._id } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]);
    const myRevenue = myRevenueAgg[0]?.total || 0;

    const totalProducts = await Product.countDocuments();
    const lowStockCount = await Product.countDocuments({ $expr: { $lte: ['$quantity', '$minStockLevel'] } });

    res.json({
      success: true,
      data: { recentSales, myTotalSales, myRevenue, totalProducts, lowStockCount },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
