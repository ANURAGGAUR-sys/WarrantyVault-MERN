const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

function getUtcDate(dateValue) {
  const date = new Date(dateValue);
  return Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
  );
}

function calculateRemainingDays(expiryDate, today = new Date()) {
  const expiryUtc = getUtcDate(expiryDate);
  const todayUtc = getUtcDate(today);
  return Math.round((expiryUtc - todayUtc) / MILLISECONDS_PER_DAY);
}

function getWarrantyStatus(expiryDate, today = new Date()) {
  const remainingDays = calculateRemainingDays(expiryDate, today);

  if (remainingDays < 0) {
    return 'EXPIRED';
  }

  if (remainingDays <= 30) {
    return 'EXPIRING_SOON';
  }

  return 'ACTIVE';
}

module.exports = {
  calculateRemainingDays,
  getWarrantyStatus,
};
