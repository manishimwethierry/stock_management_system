const { initializeDatabase, getDb } = require('./config/database');
const User = require('./models/User');
const Supplier = require('./models/Supplier');
const Product = require('./models/Product');

async function setup() {
    try {
        await initializeDatabase();
        console.log('Database initialized');

        // Check if admin exists
        const admin = await User.findByEmail('admin@thierrytech.com');
        if (!admin) {
            await User.create({
                name: 'System Admin',
                email: 'admin@thierrytech.com',
                password: 'admin123',
                role: 'admin'
            });
            console.log('✅ Admin user created: admin@thierrytech.com / admin123');
        }

        // Check if staff exists
        const staff = await User.findByEmail('staff@thierrytech.com');
        if (!staff) {
            await User.create({
                name: 'Staff Member',
                email: 'staff@thierrytech.com',
                password: 'staff123',
                role: 'staff'
            });
            console.log('✅ Staff user created: staff@thierrytech.com / staff123');
        }

        // Create sample suppliers if none exist
        const supplierCount = await Supplier.count();
        if (supplierCount === 0) {
            await Supplier.create({
                name: 'Rwanda Food Supplies Ltd',
                contact_person: 'Jean Baptiste',
                email: 'info@rwandafood.rw',
                phone: '+250 788 123 456',
                address: 'Kigali, Rwanda'
            });
            await Supplier.create({
                name: 'East African Electronics',
                contact_person: 'Sarah Mutoni',
                email: 'sales@eastafricaelec.com',
                phone: '+250 788 789 012',
                address: 'Nairobi, Kenya'
            });
            console.log('✅ Sample suppliers created');
        }

        // Create sample products if none exist
        const productCount = await Product.count();
        if (productCount === 0) {
            const suppliers = await Supplier.findAll();
            const supplierId = suppliers.length > 0 ? suppliers[0].id : null;

            await Product.create({
                name: 'Rice',
                category: 'Food',
                price: 1500,
                quantity: 100,
                barcode: 'RICE001',
                min_stock_level: 20,
                supplier_id: supplierId
            });
            await Product.create({
                name: 'Beans',
                category: 'Food',
                price: 1200,
                quantity: 80,
                barcode: 'BEANS001',
                min_stock_level: 15,
                supplier_id: supplierId
            });
            await Product.create({
                name: 'Cooking Oil',
                category: 'Food',
                price: 3500,
                quantity: 45,
                barcode: 'OIL001',
                min_stock_level: 10,
                supplier_id: supplierId
            });
            await Product.create({
                name: 'Sugar',
                category: 'Food',
                price: 1800,
                quantity: 150,
                barcode: 'SUGAR001',
                min_stock_level: 25,
                supplier_id: supplierId
            });
            await Product.create({
                name: 'Phone Charger',
                category: 'Electronics',
                price: 5000,
                quantity: 12,
                barcode: 'CHARGER001',
                min_stock_level: 10,
                supplier_id: suppliers.length > 1 ? suppliers[1].id : supplierId
            });
            console.log('✅ Sample products created');
        }

        console.log('\n🎉 Setup complete! You can now start the server with: npm start');
        console.log('   Admin: admin@thierrytech.com / admin123');
        console.log('   Staff: staff@thierrytech.com / staff123');
        process.exit(0);
    } catch (error) {
        console.error('Setup failed:', error);
        process.exit(1);
    }
}

setup();

