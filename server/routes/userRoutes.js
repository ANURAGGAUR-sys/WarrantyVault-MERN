const express = require('express');
const protect = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { updateProfile } = require('../controllers/authController');

const router = express.Router();

router.put('/profile', protect, asyncHandler(updateProfile));

module.exports = router;
