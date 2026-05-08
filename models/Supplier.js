const { getDb } = require('../config/database');

class Supplier {
    static async create(supplierData) {
        const db = getDb();
        const { name, contact_person, email, phone, address } = supplierData;
        const result = await db.run(
            `INSERT INTO suppliers (name, contact_person, email, phone, address) VALUES (?, ?, ?, ?, ?)`,
            [name, contact_person || null, email || null, phone || null, address || null]
        );
        return result.lastID;
    }

    static async findAll() {
        const db = getDb();
        return db.all('SELECT * FROM suppliers ORDER BY created_at DESC');
    }

    static async findById(id) {
        const db = getDb();
        return db.get('SELECT * FROM suppliers WHERE id = ?', [id]);
    }

    static async update(id, supplierData) {
        const db = getDb();
        const { name, contact_person, email, phone, address } = supplierData;
        return db.run(
            `UPDATE suppliers SET name = ?, contact_person = ?, email = ?, phone = ?, address = ? WHERE id = ?`,
            [name, contact_person, email, phone, address, id]
        );
    }

    static async delete(id) {
        const db = getDb();
        return db.run('DELETE FROM suppliers WHERE id = ?', [id]);
    }

    static async count() {
        const db = getDb();
        const row = await db.get('SELECT COUNT(*) as count FROM suppliers');
        return row.count;
    }
}

module.exports = Supplier;

