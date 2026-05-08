const { getDb } = require('../config/database');

class StockHistory {
    static async create(historyData) {
        const db = getDb();
        const { product_id, type, quantity, previous_qty, new_qty, recorded_by, notes } = historyData;
        const result = await db.run(
            `INSERT INTO stock_history (product_id, type, quantity, previous_qty, new_qty, recorded_by, notes) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [product_id, type, quantity, previous_qty, new_qty, recorded_by, notes || null]
        );
        return result.lastID;
    }

    static async findAll(limit = 100) {
        const db = getDb();
        return db.all(`
            SELECT sh.*, p.name as product_name, u.name as recorded_by_name
            FROM stock_history sh
            JOIN products p ON sh.product_id = p.id
            JOIN users u ON sh.recorded_by = u.id
            ORDER BY sh.date DESC
            LIMIT ?
        `, [limit]);
    }

    static async findByProductId(productId) {
        const db = getDb();
        return db.all(`
            SELECT sh.*, u.name as recorded_by_name
            FROM stock_history sh
            JOIN users u ON sh.recorded_by = u.id
            WHERE sh.product_id = ?
            ORDER BY sh.date DESC
        `, [productId]);
    }

    static async findByDateRange(startDate, endDate) {
        const db = getDb();
        return db.all(`
            SELECT sh.*, p.name as product_name, u.name as recorded_by_name
            FROM stock_history sh
            JOIN products p ON sh.product_id = p.id
            JOIN users u ON sh.recorded_by = u.id
            WHERE DATE(sh.date) BETWEEN ? AND ?
            ORDER BY sh.date DESC
        `, [startDate, endDate]);
    }

    static async getRecent(limit = 10) {
        const db = getDb();
        return db.all(`
            SELECT sh.*, p.name as product_name, u.name as recorded_by_name
            FROM stock_history sh
            JOIN products p ON sh.product_id = p.id
            JOIN users u ON sh.recorded_by = u.id
            ORDER BY sh.date DESC
            LIMIT ?
        `, [limit]);
    }
}

module.exports = StockHistory;

