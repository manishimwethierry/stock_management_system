const express = require('express');
const router = express.Router();
const { isAuthenticated } = require('../middleware/auth');
const ProductController = require('../controllers/productController');

router.get('/', isAuthenticated, ProductController.getAllProducts);
router.get('/details/:id', isAuthenticated, ProductController.getProductDetails);

module.exports = router;

