import { useEffect, useState } from 'react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';

function WarrantyPage() {
  const [warranties, setWarranties] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setError('');
    api.get('/warranties', { params: { search, status } })
      .then((response) => setWarranties(response.data.warranties))
      .catch((requestError) => {
        setWarranties([]);
        setError(requestError.response?.data?.message || 'Unable to load warranties');
      })
      .finally(() => setLoading(false));
  }, [search, status]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy-900">Warranty Tracker</h1>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search warranty..." className="rounded-lg border border-slate-300 px-3 py-2 sm:w-64" />
        <select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-lg border border-slate-300 px-3 py-2">
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="EXPIRING_SOON">Expiring Soon</option>
          <option value="EXPIRED">Expired</option>
        </select>
      </div>
      {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-slate-500">
            <tr><th className="p-4">Product</th><th className="p-4">Brand</th><th className="p-4">Purchase Date</th><th className="p-4">Expiry Date</th><th className="p-4">Remaining</th><th className="p-4">Status</th></tr>
          </thead>
          <tbody>
            {warranties.map((item) => (
              <tr key={item.id} className="border-b border-slate-100 last:border-0">
                <td className="p-4 font-medium">{item.productName}</td>
                <td className="p-4">{item.brand}</td>
                <td className="p-4">{new Date(item.purchaseDate).toLocaleDateString()}</td>
                <td className="p-4">{new Date(item.expiryDate).toLocaleDateString()}</td>
                <td className="p-4">{item.remainingDays} days</td>
                <td className="p-4"><StatusBadge status={item.status} /></td>
              </tr>
            ))}
            {!loading && !error && warranties.length === 0 && (
              <tr><td colSpan="6" className="p-4 text-center text-slate-500">No warranties match your filters.</td></tr>
            )}
            {loading && <tr><td colSpan="6" className="p-4 text-center text-slate-500">Loading warranties...</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default WarrantyPage;
