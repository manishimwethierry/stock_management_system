const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('./config/db');
const User = require('./models/User');
const Supplier = require('./models/Supplier');
const Product = require('./models/Product');
const StockHistory = require('./models/StockHistory');

const seed = async () => {
  await connectDB();

  // Clear existing data
  await User.deleteMany();
  await Supplier.deleteMany();
  await Product.deleteMany();
  await StockHistory.deleteMany();

  // Create users
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@thierrytech.com',
    password: 'admin123',
    role: 'admin',
  });
  await User.create({
    name: 'Staff User',
    email: 'staff@thierrytech.com',
    password: 'staff123',
    role: 'staff',
  });

  // Create suppliers
  const supplier1 = await Supplier.create({
    name: 'TechSupply Co.',
    contactPerson: 'Jean Pierre',
    email: 'jp@techsupply.com',
    phone: '+250788000001',
    address: 'Kigali, Rwanda',
  });
  const supplier2 = await Supplier.create({
    name: 'Global Electronics',
    contactPerson: 'Marie Claire',
    email: 'mc@globalelec.com',
    phone: '+250788000002',
    address: 'Nairobi, Kenya',
  });

  // Create products
  const products = await Product.insertMany([
    { name: 'Laptop HP 15', category: 'Computers', price: 850000, quantity: 25, minStockLevel: 5, supplier: supplier1._id },
    { name: 'Dell Monitor 24"', category: 'Monitors', price: 320000, quantity: 40, minStockLevel: 10, supplier: supplier1._id },
    { name: 'Wireless Mouse', category: 'Accessories', price: 15000, quantity: 120, minStockLevel: 20, supplier: supplier2._id },
    { name: 'USB-C Hub', category: 'Accessories', price: 25000, quantity: 8, minStockLevel: 15, supplier: supplier2._id },
    { name: 'Mechanical Keyboard', category: 'Accessories', price: 45000, quantity: 60, minStockLevel: 10, supplier: supplier1._id },
    { name: 'iPhone 14 Case', category: 'Phone Accessories', price: 8000, quantity: 3, minStockLevel: 20, supplier: supplier2._id },
    { name: 'HDMI Cable 2m', category: 'Cables', price: 5000, quantity: 200, minStockLevel: 30, supplier: supplier2._id },
    { name: 'Webcam HD 1080p', category: 'Accessories', price: 55000, quantity: 18, minStockLevel: 5, supplier: supplier1._id },
  ]);

  // Create initial stock history
  for (const product of products) {
    await StockHistory.create({
      product: product._id,
      type: 'in',
      quantity: product.quantity,
      previousQty: 0,
      newQty: product.quantity,
      recordedBy: admin._id,
      notes: 'Initial stock',
    });
  }

  console.log('✅ Database seeded successfully!');
  console.log('Admin: admin@thierrytech.com / admin123');
  console.log('Staff: staff@thierrytech.com / staff123');
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
