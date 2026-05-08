const express = require('express');
const router = express.Router();
const { isAuthenticated, isStaff } = require('../middleware/auth');
const DashboardController = require('../controllers/dashboardController');
const StockController = require('../controllers/stockController');

router.get('/staff/dashboard', isAuthenticated, isStaff, DashboardController.getStaffDashboard);
router.get('/stock/add', isAuthenticated, isStaff, StockController.getAddStock);
router.post('/stock/add', isAuthenticated, isStaff, StockController.postAddStock);

module.exports = router;

