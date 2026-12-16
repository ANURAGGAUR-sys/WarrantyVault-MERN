const express = require('express');
const protect = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { getDashboardStats } = require('../controllers/dashboardController');

const router = express.Router();

router.use(protect);
router.get('/stats', asyncHandler(getDashboardStats));

module.exports = router;
