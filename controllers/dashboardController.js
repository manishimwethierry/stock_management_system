const Product = require('../models/Product');
const Sale = require('../models/Sale');
const User = require('../models/User');
const Supplier = require('../models/Supplier');
const StockHistory = require('../models/StockHistory');

class DashboardController {
    static async getAdminDashboard(req, res) {
        try {
            const totalProducts = await Product.count();
            const totalUsers = await User.count();
            const totalSuppliers = await Supplier.count();
            const totalSales = await Sale.count();
            const totalStockValue = await Product.getTotalStockValue();
            const totalRevenue = await Sale.getTotalRevenue();
            const lowStockProducts = await Product.getLowStock();
            const recentSales = await Sale.findAll(5);
            const recentActivity = await StockHistory.getRecent(5);
            const topProducts = await Sale.getMostSoldProducts(5);
            const salesByCategory = await Sale.getSalesByCategory();

            // Sales chart - last 7 days
            const salesLabels = [];
            const salesData = [];
            const today = new Date();
            for (let i = 6; i >= 0; i--) {
                const d = new Date(today);
                d.setDate(d.getDate() - i);
                const dateStr = d.toISOString().split('T')[0];
                salesLabels.push(d.toLocaleDateString('en-US', { weekday: 'short' }));
                const daily = await Sale.getDailySales(dateStr);
                salesData.push(daily ? daily.total_revenue || 0 : 0);
            }

            // Category chart
            const categoryLabels = salesByCategory.map(c => c.category);
            const categoryData = salesByCategory.map(c => c.total_sales || 0);

            res.render('admin/dashboard', {
                title: 'Admin Dashboard - Thierry Tech Solution',
                stats: {
                    totalProducts,
                    totalUsers,
                    totalSuppliers,
                    totalSales,
                    totalStockValue,
                    totalRevenue
                },
                lowStockProducts,
                recentSales,
                recentActivity,
                topProducts,
                salesChart: { labels: salesLabels, data: salesData },
                categoryChart: { labels: categoryLabels, data: categoryData }
            });
        } catch (error) {
            console.error('Admin dashboard error:', error);
            req.flash('error', 'Failed to load dashboard');
            res.redirect('/login');
        }
    }

    static async getStaffDashboard(req, res) {
        try {
            const products = await Product.findAll();
            const lowStockProducts = await Product.getLowStock();
            const totalProducts = await Product.count();
            const totalStockValue = await Product.getTotalStockValue();
            const allActivity = await StockHistory.findAll(50);
            const recentActivity = allActivity.filter(
                activity => activity.recorded_by === req.session.userId
            ).slice(0, 10);

            res.render('staff/dashboard', {
                title: 'Staff Dashboard - Thierry Tech Solution',
                products,
                lowStockProducts,
                totalProducts,
                totalStockValue,
                recentActivity
            });
        } catch (error) {
            console.error('Staff dashboard error:', error);
            req.flash('error', 'Failed to load dashboard');
            res.redirect('/login');
        }
    }
}

module.exports = DashboardController;

