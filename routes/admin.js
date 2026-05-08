const express = require('express');
const router = express.Router();
const { isAuthenticated, isAdmin } = require('../middleware/auth');
const DashboardController = require('../controllers/dashboardController');
const UserController = require('../controllers/userController');
const SupplierController = require('../controllers/supplierController');
const ProductController = require('../controllers/productController');

router.get('/admin/dashboard', isAuthenticated, isAdmin, DashboardController.getAdminDashboard);

// Users management
router.get('/admin/users', isAuthenticated, isAdmin, UserController.getAllUsers);
router.get('/admin/users/add', isAuthenticated, isAdmin, UserController.getAddUser);
router.post('/admin/users/add', isAuthenticated, isAdmin, UserController.postAddUser);
router.get('/admin/users/edit/:id', isAuthenticated, isAdmin, UserController.getEditUser);
router.post('/admin/users/edit/:id', isAuthenticated, isAdmin, UserController.postEditUser);
router.get('/admin/users/delete/:id', isAuthenticated, isAdmin, UserController.deleteUser);

// Suppliers management
router.get('/admin/suppliers', isAuthenticated, isAdmin, SupplierController.getAllSuppliers);
router.get('/admin/suppliers/add', isAuthenticated, isAdmin, SupplierController.getAddSupplier);
router.post('/admin/suppliers/add', isAuthenticated, isAdmin, SupplierController.postAddSupplier);
router.get('/admin/suppliers/edit/:id', isAuthenticated, isAdmin, SupplierController.getEditSupplier);
router.post('/admin/suppliers/edit/:id', isAuthenticated, isAdmin, SupplierController.postEditSupplier);
router.get('/admin/suppliers/delete/:id', isAuthenticated, isAdmin, SupplierController.deleteSupplier);

// Product management (admin routes)
router.get('/products/add', isAuthenticated, isAdmin, ProductController.getAddProduct);
router.post('/products/add', isAuthenticated, isAdmin, ProductController.postAddProduct);
router.get('/products/edit/:id', isAuthenticated, isAdmin, ProductController.getEditProduct);
router.post('/products/edit/:id', isAuthenticated, isAdmin, ProductController.postEditProduct);
router.get('/products/delete/:id', isAuthenticated, isAdmin, ProductController.deleteProduct);

module.exports = router;

