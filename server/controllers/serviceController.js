const mongoose = require('mongoose');
const ServiceRecord = require('../models/ServiceRecord');
const Product = require('../models/Product');

async function findOwnedProduct(productId, userId) {
  if (!mongoose.isValidObjectId(productId)) {
    return null;
  }
  return Product.findOne({ _id: productId, userId });
}

async function createService(request, response) {
  const product = await findOwnedProduct(request.params.productId, request.user._id);
  if (!product) {
    return response.status(404).json({ message: 'Product not found' });
  }

  const { serviceCenter, serviceDate, repairCost, problemDescription, notes } =
    request.body;

  if (!serviceCenter || !serviceDate || repairCost === undefined ||
      !problemDescription) {
    return response.status(400).json({ message: 'Required service fields are missing' });
  }

  if (Number(repairCost) < 0) {
    return response.status(400).json({ message: 'Repair cost cannot be negative' });
  }

  const record = await ServiceRecord.create({
    userId: request.user._id,
    productId: product._id,
    serviceCenter,
    serviceDate,
    repairCost: Number(repairCost),
    problemDescription,
    notes: notes || '',
  });

  return response.status(201).json({
    message: 'Service record added successfully',
    record,
  });
}

async function getServices(request, response) {
  const product = await findOwnedProduct(request.params.productId, request.user._id);
  if (!product) {
    return response.status(404).json({ message: 'Product not found' });
  }

  const records = await ServiceRecord.find({
    productId: product._id,
    userId: request.user._id,
  }).sort({ serviceDate: -1 });

  return response.status(200).json({ records });
}

async function updateService(request, response) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'Invalid service record ID' });
  }

  const { serviceCenter, serviceDate, repairCost, problemDescription, notes } =
    request.body;

  if (!serviceCenter || !serviceDate || repairCost === undefined ||
      !problemDescription) {
    return response.status(400).json({ message: 'Required service fields are missing' });
  }

  if (Number(repairCost) < 0) {
    return response.status(400).json({ message: 'Repair cost cannot be negative' });
  }

  const record = await ServiceRecord.findOneAndUpdate(
    { _id: request.params.id, userId: request.user._id },
    {
      serviceCenter,
      serviceDate,
      repairCost: Number(repairCost),
      problemDescription,
      notes: notes || '',
    },
    { new: true, runValidators: true },
  );

  if (!record) {
    return response.status(404).json({ message: 'Service record not found' });
  }

  return response.status(200).json({
    message: 'Service record updated successfully',
    record,
  });
}

async function deleteService(request, response) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'Invalid service record ID' });
  }

  const record = await ServiceRecord.findOneAndDelete({
    _id: request.params.id,
    userId: request.user._id,
  });

  if (!record) {
    return response.status(404).json({ message: 'Service record not found' });
  }

  return response.status(200).json({
    message: 'Service record deleted successfully',
  });
}

module.exports = {
  createService,
  getServices,
  updateService,
  deleteService,
};
