const express = require('express');
const protect = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const {
  getWarranties,
  getExpiringWarranties,
} = require('../controllers/warrantyController');

const router = express.Router();

router.use(protect);
router.get('/', asyncHandler(getWarranties));
router.get('/expiring', asyncHandler(getExpiringWarranties));

module.exports = router;
