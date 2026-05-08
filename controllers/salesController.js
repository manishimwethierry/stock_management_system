const Product = require('../models/Product');
const Sale = require('../models/Sale');
const StockHistory = require('../models/StockHistory');

class SalesController {
    static async getRecordSale(req, res) {
        try {
            const products = await Product.findAll();
            res.render('staff/record-sale', {
                title: 'Record Sale - Thierry Tech Solution',
                products
            });
        } catch (error) {
            console.error('Get record sale error:', error);
            req.flash('error', 'Failed to load form');
            res.redirect('/dashboard');
        }
    }

    static async postRecordSale(req, res) {
        try {
            const { product_id, quantity_sold, notes } = req.body;
            
            if (!product_id || !quantity_sold || parseInt(quantity_sold) <= 0) {
                req.flash('error', 'Please select a product and enter a valid quantity');
                return res.redirect('/sales/record');
            }

            const product = await Product.findById(product_id);
            if (!product) {
                req.flash('error', 'Product not found');
                return res.redirect('/sales/record');
            }

            const qtySold = parseInt(quantity_sold);
            if (qtySold > product.quantity) {
                req.flash('error', `Not enough stock. Available: ${product.quantity}, Requested: ${qtySold}`);
                return res.redirect('/sales/record');
            }

            const previousQty = product.quantity;
            const newQty = previousQty - qtySold;
            const totalPrice = product.price * qtySold;

            // Update product quantity
            await Product.updateQuantity(product_id, newQty);

            // Create sale record
            await Sale.create({
                product_id,
                quantity_sold: qtySold,
                total_price: totalPrice,
                sold_by: req.session.userId
            });

            // Record in stock history
            await StockHistory.create({
                product_id,
                type: 'out',
                quantity: qtySold,
                previous_qty: previousQty,
                new_qty: newQty,
                recorded_by: req.session.userId,
                notes: notes || 'Sale recorded'
            });

            const updatedProduct = await Product.findById(product_id);
            const status = Product.getStockStatus(updatedProduct.quantity, updatedProduct.min_stock_level);

            // Emit real-time update
            const io = req.app.get('io');
            io.emit('saleRecorded', {
                productId: product_id,
                productName: product.name,
                quantitySold: qtySold,
                newQuantity: newQty,
                status,
                totalPrice
            });

            // Check for low stock alert
            if (newQty <= updatedProduct.min_stock_level) {
                io.emit('lowStockAlert', {
                    productId: product_id,
                    productName: product.name,
                    currentQuantity: newQty,
                    minStockLevel: updatedProduct.min_stock_level
                });
            }

            req.flash('success', `Sale recorded: ${qtySold} x ${product.name} = ${totalPrice.toLocaleString()} RWF`);
            res.redirect('/staff/dashboard');
        } catch (error) {
            console.error('Record sale error:', error);
            req.flash('error', 'Failed to record sale');
            res.redirect('/sales/record');
        }
    }

    static async getSalesHistory(req, res) {
        try {
            const sales = await Sale.findAll(100);
            res.render('shared/sales-history', {
                title: 'Sales History - Thierry Tech Solution',
                sales,
                isAdmin: req.session.userRole === 'admin'
            });
        } catch (error) {
            console.error('Sales history error:', error);
            req.flash('error', 'Failed to load sales history');
            res.redirect('/dashboard');
        }
    }
}

module.exports = SalesController;

