const { getDb } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
    static async create(userData) {
        const db = getDb();
        const { name, email, password, role } = userData;
        const hashedPassword = bcrypt.hashSync(password, 10);
        
        const result = await db.run(
            `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
            [name, email, hashedPassword, role]
        );
        return result.lastID;
    }

    static async findByEmail(email) {
        const db = getDb();
        return db.get('SELECT * FROM users WHERE email = ?', [email]);
    }

    static async findById(id) {
        const db = getDb();
        return db.get('SELECT id, name, email, role, created_at FROM users WHERE id = ?', [id]);
    }

    static async findAll() {
        const db = getDb();
        return db.all('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC');
    }

    static async update(id, userData) {
        const db = getDb();
        const { name, email, role } = userData;
        return db.run(
            `UPDATE users SET name = ?, email = ?, role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
            [name, email, role, id]
        );
    }

    static async delete(id) {
        const db = getDb();
        return db.run('DELETE FROM users WHERE id = ?', [id]);
    }

    static async count() {
        const db = getDb();
        const row = await db.get('SELECT COUNT(*) as count FROM users');
        return row.count;
    }

    static verifyPassword(password, hashedPassword) {
        return bcrypt.compareSync(password, hashedPassword);
    }
}

module.exports = User;

