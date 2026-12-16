import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';

const emptyForm = {
  productName: '',
  brand: '',
  category: '',
  modelNumber: '',
  serialNumber: '',
  purchasePrice: '',
  purchaseDate: '',
  warrantyDuration: '',
  description: '',
  imageUrl: '',
};

function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
      api.get(`/products/${id}`)
        .then((response) => {
          const product = response.data.product;
          setForm({
            ...product,
            purchaseDate: product.purchaseDate?.slice(0, 10) || '',
          });
        })
        .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load product'));
    }
  }, [id]);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (id) {
        await api.put(`/products/${id}`, form);
        navigate(`/products/${id}`);
      } else {
        const response = await api.post('/products', form);
        navigate(`/products/${response.data.product._id}`);
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to save product');
    } finally {
      setLoading(false);
    }
  }

  const inputClass = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5';

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-navy-900">{id ? 'Edit Product' : 'Add Product'}</h1>
      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {[
          ['productName', 'Product name'],
          ['brand', 'Brand'],
          ['category', 'Category'],
          ['modelNumber', 'Model number'],
          ['serialNumber', 'Serial number'],
          ['purchasePrice', 'Purchase price'],
          ['purchaseDate', 'Purchase date'],
          ['warrantyDuration', 'Warranty duration (months)'],
        ].map(([name, label]) => (
          <label key={name} className="text-sm font-medium text-slate-700">
            {label}
            <input
              name={name}
              type={name === 'purchaseDate' ? 'date' : name === 'purchasePrice' || name === 'warrantyDuration' ? 'number' : 'text'}
              value={form[name] || ''}
              onChange={update}
              required={!['serialNumber'].includes(name)}
              className={inputClass}
            />
          </label>
        ))}
      </div>
      <label className="mt-4 block text-sm font-medium text-slate-700">
        Description
        <textarea name="description" value={form.description || ''} onChange={update} className={`${inputClass} min-h-24`} />
      </label>
      <button disabled={loading} className="btn-primary mt-6">
        {loading ? 'Saving...' : id ? 'Save Changes' : 'Add Product'}
      </button>
    </form>
  );
}

export default ProductFormPage;
