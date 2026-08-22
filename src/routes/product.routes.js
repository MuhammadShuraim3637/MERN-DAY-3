const express = require('express');
const router = express.Router();

const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/authenticate');

const {
  createProductSchema,
  updateProductSchema,
  idParamSchema,
  productQuerySchema,
} = require('../validations/product.validation');

const {
  getProducts,
  getSingleProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/product.controller');

// ==================== PUBLIC ROUTES ====================
// Koi bhi (login ke bina) products dekh sakta hai - search, filter, pagination sab public hai
router.get('/', validate(productQuerySchema, 'query'), getProducts);
router.get('/:id', validate(idParamSchema, 'params'), getSingleProduct);

// ==================== PROTECTED ROUTES ====================
// authenticate middleware pehle chalta hai, phir validation, phir controller
router.post('/', authenticate, validate(createProductSchema, 'body'), createProduct);

router.patch(
  '/:id',
  authenticate,
  validate(idParamSchema, 'params'),
  validate(updateProductSchema, 'body'),
  updateProduct
);

router.delete('/:id', authenticate, validate(idParamSchema, 'params'), deleteProduct);

module.exports = router;