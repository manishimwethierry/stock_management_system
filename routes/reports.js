const express = require('express');
const router = express.Router();
const { isAuthenticated, isAdmin } = require('../middleware/auth');
const ReportController = require('../controllers/reportController');

router.get('/sales', isAuthenticated, isAdmin, ReportController.getSalesReport);
router.get('/inventory', isAuthenticated, isAdmin, ReportController.getInventoryReport);
router.get('/profit', isAuthenticated, isAdmin, ReportController.getProfitReport);
router.get('/most-sold', isAuthenticated, isAdmin, ReportController.getMostSoldProducts);

module.exports = router;

