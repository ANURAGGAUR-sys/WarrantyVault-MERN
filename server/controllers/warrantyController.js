const Product = require('../models/Product');
const {
  calculateRemainingDays,
  getWarrantyStatus,
} = require('../utils/warrantyStatus');
const escapeRegex = require('../utils/escapeRegex');

function addWarrantyDetails(product, today) {
  return {
    id: product._id,
    productName: product.productName,
    brand: product.brand,
    purchaseDate: product.purchaseDate,
    expiryDate: product.warrantyExpiryDate,
    remainingDays: calculateRemainingDays(product.warrantyExpiryDate, today),
    status: getWarrantyStatus(product.warrantyExpiryDate, today),
  };
}

async function getWarranties(request, response) {
  try {
    const today = new Date();
    const filter = { userId: request.user._id };
    const search = request.query.search;
    const status = request.query.status;

    if (search) {
      const searchText = escapeRegex(search);
      filter.$or = [
        { productName: { $regex: searchText, $options: 'i' } },
        { brand: { $regex: searchText, $options: 'i' } },
      ];
    }

    const products = await Product.find(filter).sort({
      warrantyExpiryDate: 1,
    });

    let warranties = products.map((product) =>
      addWarrantyDetails(product, today),
    );

    if (status) {
      warranties = warranties.filter(
        (warranty) => warranty.status === status.toUpperCase(),
      );
    }

    return response.status(200).json({ warranties });
  } catch (error) {
    return response.status(500).json({ message: 'Unable to get warranties' });
  }
}

async function getExpiringWarranties(request, response) {
  try {
    const today = new Date();
    const products = await Product.find({
      userId: request.user._id,
    }).sort({ warrantyExpiryDate: 1 });

    const warranties = products
      .map((product) => addWarrantyDetails(product, today))
      .filter(
        (warranty) =>
          warranty.status === 'EXPIRING_SOON' ||
          warranty.status === 'EXPIRED',
      );

    return response.status(200).json({ warranties });
  } catch (error) {
    return response
      .status(500)
      .json({ message: 'Unable to get expiring warranties' });
  }
}

module.exports = {
  getWarranties,
  getExpiringWarranties,
};
