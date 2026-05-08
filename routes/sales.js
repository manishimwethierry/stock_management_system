const express = require('express');
const router = express.Router();
const { isAuthenticated, isStaff } = require('../middleware/auth');
const SalesController = require('../controllers/salesController');

router.get('/record', isAuthenticated, isStaff, SalesController.getRecordSale);
router.post('/record', isAuthenticated, isStaff, SalesController.postRecordSale);
router.get('/history', isAuthenticated, isStaff, SalesController.getSalesHistory);

module.exports = router;

