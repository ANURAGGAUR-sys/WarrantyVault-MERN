const express = require('express');
const protect = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const {
  createService,
  getServices,
  updateService,
  deleteService,
} = require('../controllers/serviceController');

const router = express.Router();

router.use(protect);
router.post('/:productId', asyncHandler(createService));
router.get('/:productId', asyncHandler(getServices));
router.put('/:id', asyncHandler(updateService));
router.delete('/:id', asyncHandler(deleteService));

module.exports = router;
