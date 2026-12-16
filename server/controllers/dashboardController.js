const Product = require('../models/Product');
const { getWarrantyStatus } = require('../utils/warrantyStatus');

async function getDashboardStats(request, response) {
  try {
    const products = await Product.find({ userId: request.user._id }).sort({
      createdAt: -1,
    });

    const counts = {
      ACTIVE: 0,
      EXPIRING_SOON: 0,
      EXPIRED: 0,
    };

    const categoryCounts = {};

    products.forEach((product) => {
      const status = getWarrantyStatus(product.warrantyExpiryDate);
      counts[status] += 1;
      categoryCounts[product.category] =
        (categoryCounts[product.category] || 0) + 1;
    });

    const upcoming = products
      .map((product) => ({
        id: product._id,
        productName: product.productName,
        brand: product.brand,
        warrantyExpiryDate: product.warrantyExpiryDate,
        status: getWarrantyStatus(product.warrantyExpiryDate),
      }))
      .filter((product) =>
        product.status === 'EXPIRING_SOON' ||
        product.status === 'EXPIRED',
      )
      .sort((a, b) =>
        new Date(a.warrantyExpiryDate) - new Date(b.warrantyExpiryDate),
      )
      .slice(0, 5);

    return response.status(200).json({
      stats: {
        totalProducts: products.length,
        activeWarranties: counts.ACTIVE,
        expiringSoon: counts.EXPIRING_SOON,
        expiredWarranties: counts.EXPIRED,
      },
      recentProducts: products.slice(0, 5),
      upcomingWarranties: upcoming,
      categoryDistribution: Object.entries(categoryCounts).map(
        ([category, count]) => ({ category, count }),
      ),
    });
  } catch (error) {
    return response.status(500).json({ message: 'Unable to get dashboard data' });
  }
}

module.exports = { getDashboardStats };
