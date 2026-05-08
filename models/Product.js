const { getDb } = require('../config/database');

class Product {
    static async create(productData) {
        const db = getDb();
        const { name, category, price, quantity, barcode, min_stock_level, supplier_id } = productData;
        const result = await db.run(
            `INSERT INTO products (name, category, price, quantity, barcode, min_stock_level, supplier_id) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [name, category, price, quantity || 0, barcode || null, min_stock_level || 20, supplier_id || null]
        );
        return result.lastID;
    }

    static async findAll() {
        const db = getDb();
        return db.all(`
            SELECT p.*, s.name as supplier_name 
            FROM products p
            LEFT JOIN suppliers s ON p.supplier_id = s.id
            ORDER BY p.created_at DESC
        `);
    }

    static async findById(id) {
        const db = getDb();
        return db.get(`
            SELECT p.*, s.name as supplier_name 
            FROM products p
            LEFT JOIN suppliers s ON p.supplier_id = s.id
            WHERE p.id = ?
        `, [id]);
    }

    static async update(id, productData) {
        const db = getDb();
        const { name, category, price, quantity, barcode, min_stock_level, supplier_id } = productData;
        return db.run(
            `UPDATE products SET name = ?, category = ?, price = ?, quantity = ?, barcode = ?, min_stock_level = ?, supplier_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
            [name, category, price, quantity, barcode, min_stock_level, supplier_id, id]
        );
    }

    static async updateQuantity(id, newQuantity) {
        const db = getDb();
        return db.run(
            `UPDATE products SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
            [newQuantity, id]
        );
    }

    static async delete(id) {
        const db = getDb();
        return db.run('DELETE FROM products WHERE id = ?', [id]);
    }

    static async count() {
        const db = getDb();
        const row = await db.get('SELECT COUNT(*) as count FROM products');
        return row.count;
    }

    static async getTotalStockValue() {
        const db = getDb();
        const row = await db.get('SELECT SUM(price * quantity) as total FROM products');
        return row.total || 0;
    }

    static async getLowStock() {
        const db = getDb();
        return db.all(`
            SELECT p.*, s.name as supplier_name 
            FROM products p
            LEFT JOIN suppliers s ON p.supplier_id = s.id
            WHERE p.quantity <= p.min_stock_level
            ORDER BY p.quantity ASC
        `);
    }

    static getStockStatus(quantity, minStockLevel) {
        if (quantity < minStockLevel) return { label: 'Low', color: 'danger', icon: '🔴' };
        if (quantity <= 100) return { label: 'Medium', color: 'warning', icon: '🟡' };
        return { label: 'Good', color: 'success', icon: '🟢' };
    }

    static async getCategories() {
        const db = getDb();
        const rows = await db.all('SELECT DISTINCT category FROM products ORDER BY category');
        return rows.map(row => row.category);
    }
}

module.exports = Product;

