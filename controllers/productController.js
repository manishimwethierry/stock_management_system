const Product = require('../models/Product');
const StockHistory = require('../models/StockHistory');
const Supplier = require('../models/Supplier');

class ProductController {
    static async getAllProducts(req, res) {
        try {
            const products = await Product.findAll();
            const categories = await Product.getCategories();
            const suppliers = await Supplier.findAll();
            
            const productsWithStatus = products.map(product => {
                const status = Product.getStockStatus(product.quantity, product.min_stock_level);
                return { ...product, status };
            });

            res.render('shared/products', {
                title: 'Products - Thierry Tech Solution',
                products: productsWithStatus,
                categories,
                suppliers,
                isAdmin: req.session.userRole === 'admin'
            });
        } catch (error) {
            console.error('Get products error:', error);
            req.flash('error', 'Failed to load products');
            res.redirect('/dashboard');
        }
    }

    static async getAddProduct(req, res) {
        try {
            const suppliers = await Supplier.findAll();
            const categories = await Product.getCategories();
            res.render('admin/add-product', {
                title: 'Add Product - Thierry Tech Solution',
                suppliers,
                categories
            });
        } catch (error) {
            console.error('Get add product error:', error);
            req.flash('error', 'Failed to load form');
            res.redirect('/products');
        }
    }

    static async postAddProduct(req, res) {
        try {
            const { name, category, price, quantity, barcode, min_stock_level, supplier_id } = req.body;
            
            if (!name || !category || !price) {
                req.flash('error', 'Please fill in all required fields');
                return res.redirect('/products/add');
            }

            const productId = await Product.create({
                name,
                category,
                price: parseFloat(price),
                quantity: parseInt(quantity) || 0,
                barcode: barcode || null,
                min_stock_level: parseInt(min_stock_level) || 20,
                supplier_id: supplier_id || null
            });

            if (parseInt(quantity) > 0) {
                await StockHistory.create({
                    product_id: productId,
                    type: 'in',
                    quantity: parseInt(quantity),
                    previous_qty: 0,
                    new_qty: parseInt(quantity),
                    recorded_by: req.session.userId,
                    notes: 'Initial stock'
                });
            }

            const io = req.app.get('io');
            io.emit('productAdded', { productId, name });

            req.flash('success', `Product "${name}" added successfully!`);
            res.redirect('/products');
        } catch (error) {
            console.error('Add product error:', error);
            req.flash('error', 'Failed to add product');
            res.redirect('/products/add');
        }
    }

    static async getEditProduct(req, res) {
        try {
            const product = await Product.findById(req.params.id);
            if (!product) {
                req.flash('error', 'Product not found');
                return res.redirect('/products');
            }
            const suppliers = await Supplier.findAll();
            const categories = await Product.getCategories();
            
            res.render('admin/edit-product', {
                title: 'Edit Product - Thierry Tech Solution',
                product,
                suppliers,
                categories
            });
        } catch (error) {
            console.error('Get edit product error:', error);
            req.flash('error', 'Failed to load product');
            res.redirect('/products');
        }
    }

    static async postEditProduct(req, res) {
        try {
            const { id } = req.params;
            const { name, category, price, barcode, min_stock_level, supplier_id } = req.body;
            
            const product = await Product.findById(id);
            if (!product) {
                req.flash('error', 'Product not found');
                return res.redirect('/products');
            }

            await Product.update(id, {
                name,
                category,
                price: parseFloat(price),
                quantity: product.quantity,
                barcode: barcode || null,
                min_stock_level: parseInt(min_stock_level) || 20,
                supplier_id: supplier_id || null
            });

            req.flash('success', `Product "${name}" updated successfully!`);
            res.redirect('/products');
        } catch (error) {
            console.error('Edit product error:', error);
            req.flash('error', 'Failed to update product');
            res.redirect(`/products/edit/${req.params.id}`);
        }
    }

    static async deleteProduct(req, res) {
        try {
            const { id } = req.params;
            const product = await Product.findById(id);
            
            if (!product) {
                req.flash('error', 'Product not found');
                return res.redirect('/products');
            }

            await Product.delete(id);
            req.flash('success', `Product "${product.name}" deleted successfully!`);
            res.redirect('/products');
        } catch (error) {
            console.error('Delete product error:', error);
            req.flash('error', 'Failed to delete product');
            res.redirect('/products');
        }
    }

    static async getProductDetails(req, res) {
        try {
            const product = await Product.findById(req.params.id);
            if (!product) {
                req.flash('error', 'Product not found');
                return res.redirect('/products');
            }

            const stockHistory = await StockHistory.findByProductId(product.id);
            const status = Product.getStockStatus(product.quantity, product.min_stock_level);

            res.render('shared/product-details', {
                title: `${product.name} - Thierry Tech Solution`,
                product: { ...product, status },
                stockHistory
            });
        } catch (error) {
            console.error('Product details error:', error);
            req.flash('error', 'Failed to load product details');
            res.redirect('/products');
        }
    }
}

module.exports = ProductController;

