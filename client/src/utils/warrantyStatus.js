const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

function utcDay(dateValue) {
  const date = new Date(dateValue);
  return Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
  );
}

export function getRemainingWarrantyDays(expiryDate, today = new Date()) {
  return Math.round((utcDay(expiryDate) - utcDay(today)) / MILLISECONDS_PER_DAY);
}

export function getWarrantyStatus(expiryDate, today = new Date()) {
  const remainingDays = getRemainingWarrantyDays(expiryDate, today);

  if (remainingDays < 0) return 'EXPIRED';
  if (remainingDays <= 30) return 'EXPIRING_SOON';
  return 'ACTIVE';
}
