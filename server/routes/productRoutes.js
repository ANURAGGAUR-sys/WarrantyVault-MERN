const express = require('express');
const protect = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const {
  createProduct,
  getProducts,
  getProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');

const router = express.Router();

router.use(protect);
router.get('/', asyncHandler(getProducts));
router.post('/', asyncHandler(createProduct));
router.get('/:id', asyncHandler(getProduct));
router.put('/:id', asyncHandler(updateProduct));
router.delete('/:id', asyncHandler(deleteProduct));

module.exports = router;
