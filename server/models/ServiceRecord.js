const mongoose = require('mongoose');

const serviceRecordSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    serviceCenter: {
      type: String,
      required: [true, 'Service centre name is required'],
      trim: true,
    },
    serviceDate: {
      type: Date,
      required: [true, 'Service date is required'],
    },
    repairCost: {
      type: Number,
      required: [true, 'Repair cost is required'],
      min: [0, 'Repair cost cannot be negative'],
    },
    problemDescription: {
      type: String,
      required: [true, 'Problem description is required'],
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model('ServiceRecord', serviceRecordSchema);
