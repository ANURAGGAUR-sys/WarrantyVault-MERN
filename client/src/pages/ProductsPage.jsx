import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Search } from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { getWarrantyStatus } from '../utils/warrantyStatus';

function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api.get('/products', { params: { search } })
      .then((response) => setProducts(response.data.products))
      .catch((requestError) => {
        setProducts([]);
        setError(requestError.response?.data?.message || 'Unable to load products');
      })
      .finally(() => setLoading(false));
  }, [search]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-navy-900">My Products</h1>
        <Link to="/products/add" className="btn-primary">Add Product</Link>
      </div>
      <div className="mt-5 flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
        <Search size={18} className="text-slate-400" />
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products..." className="w-full outline-none" />
      </div>
      {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => (
          <Link key={product._id} to={`/products/${product._id}`} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-blue-300">
            <div className="flex items-start justify-between">
              <div className="rounded-lg bg-blue-50 p-3 text-blue-700"><Package size={22} /></div>
              <StatusBadge status={getWarrantyStatus(product.warrantyExpiryDate)} />
            </div>
            <h2 className="mt-4 font-bold text-navy-900">{product.productName}</h2>
            <p className="text-sm text-slate-500">{product.brand} • {product.category}</p>
            <p className="mt-3 text-xs text-slate-500">Expires {new Date(product.warrantyExpiryDate).toLocaleDateString()}</p>
          </Link>
        ))}
        {loading && <p className="text-sm text-slate-500">Loading products...</p>}
        {!loading && !error && products.length === 0 && <p className="text-sm text-slate-500">No products found.</p>}
      </div>
    </div>
  );
}

export default ProductsPage;
