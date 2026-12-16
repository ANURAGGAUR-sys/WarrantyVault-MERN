const mongoose = require('mongoose');
const Product = require('../models/Product');
const calculateWarrantyExpiry = require('../utils/warrantyDate');
const escapeRegex = require('../utils/escapeRegex');

const requiredFields = [
  'productName',
  'brand',
  'category',
  'modelNumber',
  'purchasePrice',
  'purchaseDate',
  'warrantyDuration',
];

function validateProductInput(body) {
  for (const field of requiredFields) {
    if (body[field] === undefined || body[field] === null || body[field] === '') {
      return `${field} is required`;
    }
  }

  if (Number(body.purchasePrice) < 0) {
    return 'Purchase price cannot be negative';
  }

  if (!Number.isInteger(Number(body.warrantyDuration)) ||
      Number(body.warrantyDuration) < 1) {
    return 'Warranty duration must be a positive whole number';
  }

  return null;
}

async function createProduct(request, response) {
  try {
    const validationError = validateProductInput(request.body);
    if (validationError) {
      return response.status(400).json({ message: validationError });
    }

    const warrantyExpiryDate = calculateWarrantyExpiry(
      request.body.purchaseDate,
      Number(request.body.warrantyDuration),
    );

    const product = await Product.create({
      userId: request.user._id,
      productName: request.body.productName,
      brand: request.body.brand,
      category: request.body.category,
      modelNumber: request.body.modelNumber,
      serialNumber: request.body.serialNumber || '',
      purchasePrice: Number(request.body.purchasePrice),
      purchaseDate: new Date(
        String(request.body.purchaseDate).slice(0, 10) + 'T00:00:00.000Z',
      ),
      warrantyDuration: Number(request.body.warrantyDuration),
      warrantyExpiryDate,
      description: request.body.description || '',
      imageUrl: request.body.imageUrl || '',
    });

    return response.status(201).json({
      message: 'Product added successfully',
      product,
    });
  } catch (error) {
    return response.status(400).json({
      message: error.message || 'Unable to add product',
    });
  }
}

async function getProducts(request, response) {
  try {
    const filter = { userId: request.user._id };
    const search = request.query.search;
    const category = request.query.category;

    if (search) {
      const searchText = escapeRegex(search);
      filter.$or = [
        { productName: { $regex: searchText, $options: 'i' } },
        { brand: { $regex: searchText, $options: 'i' } },
        { modelNumber: { $regex: searchText, $options: 'i' } },
      ];
    }

    if (category) {
      filter.category = category;
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    return response.status(200).json({ products });
  } catch (error) {
    return response.status(500).json({ message: 'Unable to get products' });
  }
}

async function getProduct(request, response) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'Invalid product ID' });
  }

  const product = await Product.findOne({
    _id: request.params.id,
    userId: request.user._id,
  });

  if (!product) {
    return response.status(404).json({ message: 'Product not found' });
  }

  return response.status(200).json({ product });
}

async function updateProduct(request, response) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'Invalid product ID' });
  }

  try {
    const validationError = validateProductInput(request.body);
    if (validationError) {
      return response.status(400).json({ message: validationError });
    }

    const warrantyExpiryDate = calculateWarrantyExpiry(
      request.body.purchaseDate,
      Number(request.body.warrantyDuration),
    );

    const product = await Product.findOneAndUpdate(
      { _id: request.params.id, userId: request.user._id },
      {
        productName: request.body.productName,
        brand: request.body.brand,
        category: request.body.category,
        modelNumber: request.body.modelNumber,
        serialNumber: request.body.serialNumber || '',
        purchasePrice: Number(request.body.purchasePrice),
        purchaseDate: new Date(
          String(request.body.purchaseDate).slice(0, 10) + 'T00:00:00.000Z',
        ),
        warrantyDuration: Number(request.body.warrantyDuration),
        warrantyExpiryDate,
        description: request.body.description || '',
        imageUrl: request.body.imageUrl || '',
      },
      { new: true, runValidators: true },
    );

    if (!product) {
      return response.status(404).json({ message: 'Product not found' });
    }

    return response.status(200).json({
      message: 'Product updated successfully',
      product,
    });
  } catch (error) {
    return response.status(400).json({
      message: error.message || 'Unable to update product',
    });
  }
}

async function deleteProduct(request, response) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'Invalid product ID' });
  }

  const product = await Product.findOneAndDelete({
    _id: request.params.id,
    userId: request.user._id,
  });

  if (!product) {
    return response.status(404).json({ message: 'Product not found' });
  }

  return response.status(200).json({ message: 'Product deleted successfully' });
}

module.exports = {
  createProduct,
  getProducts,
  getProduct,
  updateProduct,
  deleteProduct,
};
