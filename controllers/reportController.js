const Product = require('../models/Product');
const Sale = require('../models/Sale');
const StockHistory = require('../models/StockHistory');

class ReportController {
    static async getSalesReport(req, res) {
        try {
            const { start_date, end_date } = req.query;
            let sales = [];
            let reportTitle = 'All Sales';

            if (start_date && end_date) {
                sales = await Sale.findByDateRange(start_date, end_date);
                reportTitle = `Sales from ${start_date} to ${end_date}`;
            } else {
                sales = await Sale.findAll(500);
            }

            const totalRevenue = sales.reduce((sum, s) => sum + s.total_price, 0);
            const totalItems = sales.reduce((sum, s) => sum + s.quantity_sold, 0);

            res.render('admin/reports/sales', {
                title: 'Sales Report - Thierry Tech Solution',
                sales,
                reportTitle,
                totalRevenue,
                totalItems,
                start_date,
                end_date
            });
        } catch (error) {
            console.error('Sales report error:', error);
            req.flash('error', 'Failed to generate report');
            res.redirect('/admin/dashboard');
        }
    }

    static async getInventoryReport(req, res) {
        try {
            const products = await Product.findAll();
            const categories = await Product.getCategories();
            
            const categorySummary = categories.map(cat => {
                const catProducts = products.filter(p => p.category === cat);
                return {
                    category: cat,
                    productCount: catProducts.length,
                    totalQuantity: catProducts.reduce((sum, p) => sum + p.quantity, 0),
                    totalValue: catProducts.reduce((sum, p) => sum + (p.price * p.quantity), 0)
                };
            });

            const totalStockValue = products.reduce((sum, p) => sum + (p.price * p.quantity), 0);
            const totalProducts = products.length;
            const lowStockCount = products.filter(p => p.quantity <= p.min_stock_level).length;

            res.render('admin/reports/inventory', {
                title: 'Inventory Report - Thierry Tech Solution',
                products,
                categorySummary,
                totalStockValue,
                totalProducts,
                lowStockCount
            });
        } catch (error) {
            console.error('Inventory report error:', error);
            req.flash('error', 'Failed to generate report');
            res.redirect('/admin/dashboard');
        }
    }

    static async getProfitReport(req, res) {
        try {
            const { start_date, end_date } = req.query;
            let sales = [];
            let reportTitle = 'All Time Profit/Loss';

            if (start_date && end_date) {
                sales = await Sale.findByDateRange(start_date, end_date);
                reportTitle = `Profit/Loss from ${start_date} to ${end_date}`;
            } else {
                sales = await Sale.findAll(500);
            }

            const totalRevenue = sales.reduce((sum, s) => sum + s.total_price, 0);
            const totalItems = sales.reduce((sum, s) => sum + s.quantity_sold, 0);
            const avgSaleValue = sales.length > 0 ? totalRevenue / sales.length : 0;

            // Monthly breakdown
            const monthlyData = {};
            sales.forEach(sale => {
                const month = sale.sale_date.substring(0, 7); // YYYY-MM
                if (!monthlyData[month]) {
                    monthlyData[month] = { revenue: 0, items: 0, count: 0 };
                }
                monthlyData[month].revenue += sale.total_price;
                monthlyData[month].items += sale.quantity_sold;
                monthlyData[month].count += 1;
            });

            const monthlyBreakdown = Object.entries(monthlyData)
                .map(([month, data]) => ({ month, ...data }))
                .sort((a, b) => a.month.localeCompare(b.month));

            res.render('admin/reports/profit', {
                title: 'Profit/Loss Report - Thierry Tech Solution',
                reportTitle,
                totalRevenue,
                totalItems,
                avgSaleValue,
                monthlyBreakdown,
                start_date,
                end_date
            });
        } catch (error) {
            console.error('Profit report error:', error);
            req.flash('error', 'Failed to generate report');
            res.redirect('/admin/dashboard');
        }
    }

    static async getMostSoldProducts(req, res) {
        try {
            const mostSold = await Sale.getMostSoldProducts(20);
            res.render('admin/reports/most-sold', {
                title: 'Most Sold Products - Thierry Tech Solution',
                mostSold
            });
        } catch (error) {
            console.error('Most sold report error:', error);
            req.flash('error', 'Failed to generate report');
            res.redirect('/admin/dashboard');
        }
    }
}

module.exports = ReportController;

