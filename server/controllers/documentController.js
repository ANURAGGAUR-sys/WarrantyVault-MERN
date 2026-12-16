const mongoose = require('mongoose');
const Document = require('../models/Document');
const Product = require('../models/Product');
const { cloudinary, configureCloudinary } =
  require('../config/cloudinary');

async function uploadDocument(request, response) {
  if (!configureCloudinary()) {
    return response.status(503).json({
      message: 'Cloudinary is not configured. Add the Cloudinary environment variables.',
    });
  }

  if (!mongoose.isValidObjectId(request.params.productId)) {
    return response.status(400).json({ message: 'Invalid product ID' });
  }

  if (!request.file) {
    return response.status(400).json({ message: 'Receipt file is required' });
  }

  try {
    const product = await Product.findOne({
      _id: request.params.productId,
      userId: request.user._id,
    });

    if (!product) {
      return response.status(404).json({ message: 'Product not found' });
    }

    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'warrantyvault/receipts',
          resource_type: 'auto',
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        },
      );

      uploadStream.end(request.file.buffer);
    });

    const document = await Document.create({
      userId: request.user._id,
      productId: product._id,
      fileName: request.file.originalname,
      fileUrl: uploadResult.secure_url,
      fileType: request.file.mimetype,
      cloudinaryPublicId: uploadResult.public_id,
    });

    return response.status(201).json({
      message: 'Receipt uploaded successfully',
      document,
    });
  } catch (error) {
    if (error.http_code === 401) {
      return response.status(502).json({
        message:
          'Cloudinary rejected its configured credentials. Check the Cloudinary environment settings.',
      });
    }

    return response.status(500).json({ message: 'Unable to upload receipt' });
  }
}

async function getDocuments(request, response) {
  if (!mongoose.isValidObjectId(request.params.productId)) {
    return response.status(400).json({ message: 'Invalid product ID' });
  }

  const product = await Product.findOne({
    _id: request.params.productId,
    userId: request.user._id,
  });

  if (!product) {
    return response.status(404).json({ message: 'Product not found' });
  }

  const documents = await Document.find({
    productId: product._id,
    userId: request.user._id,
  }).sort({ uploadedAt: -1 });

  return response.status(200).json({ documents });
}

async function deleteDocument(request, response) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'Invalid document ID' });
  }

  const document = await Document.findOne({
    _id: request.params.id,
    userId: request.user._id,
  });

  if (!document) {
    return response.status(404).json({ message: 'Document not found' });
  }

  if (configureCloudinary()) {
    await cloudinary.uploader.destroy(document.cloudinaryPublicId, {
      resource_type: 'image',
    });
  }

  await document.deleteOne();
  return response.status(200).json({ message: 'Document deleted successfully' });
}

module.exports = {
  uploadDocument,
  getDocuments,
  deleteDocument,
};
