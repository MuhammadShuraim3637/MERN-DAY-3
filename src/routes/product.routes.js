const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');

// Specific routes PEHLE
router.get('/', productController.getProducts);
router.get('/search', productController.searchProducts);
router.get('/paginate', productController.paginateProducts); // 👈 Fixed Position

// Dynamic ID routes AAKHIR mein
router.get('/:id', productController.getSingleProduct);
router.post('/', productController.createProduct);
router.put('/:id', productController.updateProduct);
router.delete('/:id', productController.deleteProduct);

module.exports = router;