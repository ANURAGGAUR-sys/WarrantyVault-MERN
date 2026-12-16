const express = require('express');
const protect = require('../middleware/auth');
const upload = require('../middleware/upload');
const asyncHandler = require('../utils/asyncHandler');
const {
  uploadDocument,
  getDocuments,
  deleteDocument,
} = require('../controllers/documentController');

const router = express.Router();

router.use(protect);
router.post('/:productId', upload.single('receipt'), asyncHandler(uploadDocument));
router.get('/:productId', asyncHandler(getDocuments));
router.delete('/:id', asyncHandler(deleteDocument));

module.exports = router;
