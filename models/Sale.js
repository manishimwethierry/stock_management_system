const { getDb } = require('../config/database');

class Sale {
    static async create(saleData) {
        const db = getDb();
        const { product_id, quantity_sold, total_price, sold_by } = saleData;
        const result = await db.run(
            `INSERT INTO sales (product_id, quantity_sold, total_price, sold_by) VALUES (?, ?, ?, ?)`,
            [product_id, quantity_sold, total_price, sold_by]
        );
        return result.lastID;
    }

    static async findAll(limit = 100) {
        const db = getDb();
        return db.all(`
            SELECT s.*, p.name as product_name, p.category, u.name as sold_by_name
            FROM sales s
            JOIN products p ON s.product_id = p.id
            JOIN users u ON s.sold_by = u.id
            ORDER BY s.sale_date DESC
            LIMIT ?
        `, [limit]);
    }

    static async findByDateRange(startDate, endDate) {
        const db = getDb();
        return db.all(`
            SELECT s.*, p.name as product_name, p.category, u.name as sold_by_name
            FROM sales s
            JOIN products p ON s.product_id = p.id
            JOIN users u ON s.sold_by = u.id
            WHERE DATE(s.sale_date) BETWEEN ? AND ?
            ORDER BY s.sale_date DESC
        `, [startDate, endDate]);
    }

    static async findByProductId(productId) {
        const db = getDb();
        return db.all(`
            SELECT s.*, u.name as sold_by_name
            FROM sales s
            JOIN users u ON s.sold_by = u.id
            WHERE s.product_id = ?
            ORDER BY s.sale_date DESC
        `, [productId]);
    }

    static async getDailySales(date) {
        const db = getDb();
        return db.get(`
            SELECT COUNT(*) as total_sales, SUM(quantity_sold) as total_items, SUM(total_price) as total_revenue
            FROM sales
            WHERE DATE(sale_date) = ?
        `, [date]);
    }

    static async getMonthlySales(year, month) {
        const db = getDb();
        return db.get(`
            SELECT COUNT(*) as total_sales, SUM(quantity_sold) as total_items, SUM(total_price) as total_revenue
            FROM sales
            WHERE strftime('%Y', sale_date) = ? AND strftime('%m', sale_date) = ?
        `, [year.toString(), month.toString().padStart(2, '0')]);
    }

    static async getMostSoldProducts(limit = 10) {
        const db = getDb();
        return db.all(`
            SELECT p.id, p.name, p.category, SUM(s.quantity_sold) as total_sold, SUM(s.total_price) as total_revenue
            FROM sales s
            JOIN products p ON s.product_id = p.id
            GROUP BY p.id
            ORDER BY total_sold DESC
            LIMIT ?
        `, [limit]);
    }

    static async getSalesByCategory() {
        const db = getDb();
        return db.all(`
            SELECT p.category, COUNT(*) as total_sales, SUM(s.total_price) as total_revenue
            FROM sales s
            JOIN products p ON s.product_id = p.id
            GROUP BY p.category
            ORDER BY total_revenue DESC
        `);
    }

    static async getTotalRevenue() {
        const db = getDb();
        const row = await db.get('SELECT SUM(total_price) as total FROM sales');
        return row.total || 0;
    }

    static async count() {
        const db = getDb();
        const row = await db.get('SELECT COUNT(*) as count FROM sales');
        return row.count;
    }
}

module.exports = Sale;

