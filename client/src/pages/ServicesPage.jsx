import { useEffect, useState } from 'react';
import api from '../services/api';

function ServicesPage() {
  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState('');
  const [records, setRecords] = useState([]);
  const [editingId, setEditingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    serviceCenter: '',
    serviceDate: '',
    repairCost: '',
    problemDescription: '',
    notes: '',
  });

  useEffect(() => {
    api.get('/products')
      .then((response) => setProducts(response.data.products))
      .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load products'));
  }, []);

  useEffect(() => {
    if (productId) {
      api.get(`/services/${productId}`)
        .then((response) => {
          setRecords(response.data.records);
          setError('');
        })
        .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load service history'));
    } else {
      setRecords([]);
    }
  }, [productId]);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      if (editingId) {
        await api.put(`/services/${editingId}`, form);
      } else {
        await api.post(`/services/${productId}`, form);
      }
      setEditingId('');
      setForm({ serviceCenter: '', serviceDate: '', repairCost: '', problemDescription: '', notes: '' });
      const response = await api.get(`/services/${productId}`);
      setRecords(response.data.records);
      setMessage('Service record saved successfully.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to save service record');
    } finally {
      setSaving(false);
    }
  }

  function edit(record) {
    setEditingId(record._id);
    setForm({
      serviceCenter: record.serviceCenter,
      serviceDate: record.serviceDate?.slice(0, 10) || '',
      repairCost: record.repairCost,
      problemDescription: record.problemDescription,
      notes: record.notes || '',
    });
  }

  async function remove(recordId) {
    if (!window.confirm('Delete this service record?')) return;
    setError('');
    setMessage('');
    try {
      await api.delete(`/services/${recordId}`);
      setRecords(records.filter((record) => record._id !== recordId));
      setMessage('Service record deleted.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to delete service record');
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy-900">Service History</h1>
      {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">{message}</p>}
      <select value={productId} onChange={(event) => setProductId(event.target.value)} className="mt-5 w-full max-w-md rounded-lg border border-slate-300 px-3 py-2.5">
        <option value="">Select a product</option>
        {products.map((product) => <option key={product._id} value={product._id}>{product.productName}</option>)}
      </select>

      {productId && (
        <form onSubmit={submit} className="mt-5 grid gap-4 rounded-xl border border-slate-200 bg-white p-5 md:grid-cols-2">
          <input name="serviceCenter" value={form.serviceCenter} onChange={update} required placeholder="Service centre" className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2" />
          <input type="date" name="serviceDate" value={form.serviceDate} onChange={update} required className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2" />
          <input type="number" min="0" name="repairCost" value={form.repairCost} onChange={update} required placeholder="Repair cost" className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2" />
          <input name="problemDescription" value={form.problemDescription} onChange={update} required placeholder="Problem description" className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2" />
          <textarea name="notes" value={form.notes} onChange={update} placeholder="Additional notes" className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 md:col-span-2" />
          <button disabled={saving} className="btn-primary w-fit">{saving ? 'Saving...' : editingId ? 'Update Record' : 'Add Record'}</button>
        </form>
      )}

      <div className="mt-5 space-y-3">
        {records.map((record) => (
          <div key={record._id} className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex justify-between">
              <h2 className="font-bold">{record.serviceCenter}</h2>
              <div className="space-x-3 text-sm">
                <button onClick={() => edit(record)} className="text-blue-600">Edit</button>
                <button onClick={() => remove(record._id)} className="text-red-600">Delete</button>
              </div>
            </div>
            <p className="mt-1 text-sm text-slate-500">{new Date(record.serviceDate).toLocaleDateString()} • Repair cost: {record.repairCost}</p>
            <p className="mt-3 text-sm">{record.problemDescription}</p>
            {record.notes && <p className="mt-2 text-sm text-slate-500">{record.notes}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

export default ServicesPage;
