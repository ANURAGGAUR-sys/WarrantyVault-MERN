function StatusBadge({ status }) {
  const styles = {
    ACTIVE: 'bg-green-100 text-green-700',
    EXPIRING_SOON: 'bg-orange-100 text-orange-700',
    EXPIRED: 'bg-red-100 text-red-700',
  };

  const label = status === 'EXPIRING_SOON' ? 'Expiring Soon' : status;

  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status] || 'bg-slate-100 text-slate-700'}`}>
      {label}
    </span>
  );
}

export default StatusBadge;
