const express = require('express');
const router = express.Router();
const Sale = require('../models/Sale');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/reports/sales
router.get('/sales', protect, adminOnly, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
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
      .limit(500);

    const totalRevenue = sales.reduce((sum, s) => sum + s.totalPrice, 0);
    const totalItems = sales.reduce((sum, s) => sum + s.quantitySold, 0);

    res.json({ success: true, data: sales, totalRevenue, totalItems });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/reports/inventory
router.get('/inventory', protect, adminOnly, async (req, res) => {
  try {
    const products = await Product.find().populate('supplier', 'name');
    const categories = [...new Set(products.map((p) => p.category))];

    const categorySummary = categories.map((cat) => {
      const catProducts = products.filter((p) => p.category === cat);
      return {
        category: cat,
        productCount: catProducts.length,
        totalQuantity: catProducts.reduce((sum, p) => sum + p.quantity, 0),
        totalValue: catProducts.reduce((sum, p) => sum + p.price * p.quantity, 0),
      };
    });

    const totalStockValue = products.reduce((sum, p) => sum + p.price * p.quantity, 0);
    const lowStockCount = products.filter((p) => p.quantity <= p.minStockLevel).length;

    res.json({
      success: true,
      data: products,
      categorySummary,
      totalStockValue,
      totalProducts: products.length,
      lowStockCount,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/reports/profit
router.get('/profit', protect, adminOnly, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    let query = {};
    if (startDate && endDate) {
      query.saleDate = {
        $gte: new Date(startDate),
        $lte: new Date(new Date(endDate).setHours(23, 59, 59, 999)),
      };
    }

    const sales = await Sale.find(query).sort({ saleDate: 1 }).limit(500);

    const totalRevenue = sales.reduce((sum, s) => sum + s.totalPrice, 0);
    const totalItems = sales.reduce((sum, s) => sum + s.quantitySold, 0);
    const avgSaleValue = sales.length > 0 ? totalRevenue / sales.length : 0;

    // Monthly breakdown
    const monthlyMap = {};
    sales.forEach((sale) => {
      const month = sale.saleDate.toISOString().substring(0, 7);
      if (!monthlyMap[month]) monthlyMap[month] = { revenue: 0, items: 0, count: 0 };
      monthlyMap[month].revenue += sale.totalPrice;
      monthlyMap[month].items += sale.quantitySold;
      monthlyMap[month].count += 1;
    });

    const monthlyBreakdown = Object.entries(monthlyMap)
      .map(([month, data]) => ({ month, ...data }))
      .sort((a, b) => a.month.localeCompare(b.month));

    res.json({ success: true, totalRevenue, totalItems, avgSaleValue, monthlyBreakdown });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/reports/most-sold
router.get('/most-sold', protect, adminOnly, async (req, res) => {
  try {
    const mostSold = await Sale.aggregate([
      {
        $group: {
          _id: '$product',
          totalSold: { $sum: '$quantitySold' },
          totalRevenue: { $sum: '$totalPrice' },
        },
      },
      { $sort: { totalSold: -1 } },
      { $limit: 20 },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product',
        },
      },
      { $unwind: '$product' },
      {
        $project: {
          _id: 0,
          productId: '$_id',
          name: '$product.name',
          category: '$product.category',
          totalSold: 1,
          totalRevenue: 1,
        },
      },
    ]);

    res.json({ success: true, data: mostSold });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
