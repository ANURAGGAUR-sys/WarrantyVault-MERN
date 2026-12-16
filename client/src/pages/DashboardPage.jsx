import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ShieldCheck, Clock3, CircleAlert } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-bold text-navy-900">{value}</p>
        </div>
        <div className={`rounded-lg p-2 ${color}`}><Icon size={20} /></div>
      </div>
    </div>
  );
}

function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard/stats')
      .then((response) => setData(response.data))
      .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load dashboard'));
  }, []);

  if (error) return <p className="rounded-lg bg-red-50 p-4 text-red-700">{error}</p>;
  if (!data) return <p className="text-slate-500">Loading dashboard...</p>;

  const { stats } = data;

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">Your warranty overview</p>
        </div>
        <Link to="/products/add" className="btn-primary">
          Add Product
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Products" value={stats.totalProducts} icon={Package} color="bg-blue-100 text-blue-700" />
        <StatCard title="Active Warranties" value={stats.activeWarranties} icon={ShieldCheck} color="bg-green-100 text-green-700" />
        <StatCard title="Expiring Soon" value={stats.expiringSoon} icon={Clock3} color="bg-orange-100 text-orange-700" />
        <StatCard title="Expired" value={stats.expiredWarranties} icon={CircleAlert} color="bg-red-100 text-red-700" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-navy-900">Recently Added Products</h2>
          <div className="mt-4 space-y-3">
            {data.recentProducts.length === 0 && <p className="text-sm text-slate-500">No products added yet.</p>}
            {data.recentProducts.map((product) => (
              <Link
                key={product._id}
                to={`/products/${product._id}`}
                className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-0"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{product.productName}</span>
                  <span className="block truncate text-xs text-slate-500">{product.brand} · {product.category}</span>
                </span>
                <span className="shrink-0 text-xs text-slate-500">
                  {new Date(product.createdAt).toLocaleDateString()}
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-navy-900">Upcoming Expirations</h2>
          <div className="mt-4 space-y-3">
            {data.upcomingWarranties.length === 0 && <p className="text-sm text-slate-500">No upcoming expirations.</p>}
            {data.upcomingWarranties.map((item) => (
              <div key={item.id} className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-0">
                <div><p className="font-medium">{item.productName}</p><p className="text-xs text-slate-500">{new Date(item.warrantyExpiryDate).toLocaleDateString()}</p></div>
                <StatusBadge status={item.status} />
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-navy-900">Category Distribution</h2>
          <div className="mt-4 h-52">
            {data.categoryDistribution.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.categoryDistribution}>
                  <XAxis dataKey="category" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2563eb" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="text-sm text-slate-500">No category data yet.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}

export default DashboardPage;
