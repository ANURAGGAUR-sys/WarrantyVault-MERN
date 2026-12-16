const multer = require('multer');

const allowedTypes = [
  'application/pdf',
  'image/jpeg',
  'image/png',
];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(request, file, callback) {
    if (allowedTypes.includes(file.mimetype)) {
      callback(null, true);
    } else {
      callback(new Error('Only PDF, JPG, JPEG and PNG files are allowed'));
    }
  },
});

module.exports = upload;
