const Product = require('../models/Product');
const StockHistory = require('../models/StockHistory');

class StockController {
    static async getAddStock(req, res) {
        try {
            const products = await Product.findAll();
            res.render('staff/add-stock', {
                title: 'Add Stock - Thierry Tech Solution',
                products
            });
        } catch (error) {
            console.error('Get add stock error:', error);
            req.flash('error', 'Failed to load form');
            res.redirect('/dashboard');
        }
    }

    static async postAddStock(req, res) {
        try {
            const { product_id, quantity, notes } = req.body;
            
            if (!product_id || !quantity || parseInt(quantity) <= 0) {
                req.flash('error', 'Please select a product and enter a valid quantity');
                return res.redirect('/stock/add');
            }

            const product = await Product.findById(product_id);
            if (!product) {
                req.flash('error', 'Product not found');
                return res.redirect('/stock/add');
            }

            const previousQty = product.quantity;
            const newQty = previousQty + parseInt(quantity);

            await Product.updateQuantity(product_id, newQty);

            await StockHistory.create({
                product_id,
                type: 'in',
                quantity: parseInt(quantity),
                previous_qty: previousQty,
                new_qty: newQty,
                recorded_by: req.session.userId,
                notes: notes || 'Stock added'
            });

            const updatedProduct = await Product.findById(product_id);
            const status = Product.getStockStatus(updatedProduct.quantity, updatedProduct.min_stock_level);

            const io = req.app.get('io');
            io.emit('stockUpdated', {
                productId: product_id,
                productName: product.name,
                newQuantity: newQty,
                status
            });

            req.flash('success', `Added ${quantity} units to "${product.name}". New quantity: ${newQty}`);
            res.redirect('/staff/dashboard');
        } catch (error) {
            console.error('Add stock error:', error);
            req.flash('error', 'Failed to add stock');
            res.redirect('/stock/add');
        }
    }
}

module.exports = StockController;

