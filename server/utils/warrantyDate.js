function calculateWarrantyExpiry(purchaseDate, warrantyDuration) {
  const dateOnly = String(purchaseDate).slice(0, 10);
  const [year, month, day] = dateOnly.split('-').map(Number);

  if (!year || !month || !day) {
    throw new Error('Valid purchase date is required');
  }

  const totalMonths = year * 12 + month - 1 + Number(warrantyDuration);
  const expiryYear = Math.floor(totalMonths / 12);
  const expiryMonth = totalMonths % 12;
  const lastDayOfExpiryMonth = new Date(
    Date.UTC(expiryYear, expiryMonth + 1, 0),
  ).getUTCDate();

  return new Date(
    Date.UTC(
      expiryYear,
      expiryMonth,
      Math.min(day, lastDayOfExpiryMonth),
    ),
  );
}

module.exports = calculateWarrantyExpiry;
