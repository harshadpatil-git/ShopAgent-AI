const express = require('express');
const router = express.Router();
const {
  getProducts,
  searchProducts,
  getProductById,
  compareProducts,
  getCategories
} = require('../controllers/productController');

// GET /api/categories - Get category tree (must be before :id route)
router.get('/categories', getCategories);

// GET /api/products/search - Search products
router.get('/search', searchProducts);

// GET /api/products/compare - Compare products
router.get('/compare', compareProducts);

// GET /api/products - Get all products with filters
router.get('/', getProducts);

// GET /api/products/:id - Get single product
router.get('/:id', getProductById);

module.exports = router;
