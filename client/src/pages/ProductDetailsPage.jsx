import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { getWarrantyStatus } from '../utils/warrantyStatus';

function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [records, setRecords] = useState([]);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [receiptSuccess, setReceiptSuccess] = useState('');
  const [receiptError, setReceiptError] = useState('');
  const [documentListError, setDocumentListError] = useState('');
  const [serviceListError, setServiceListError] = useState('');
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const receiptInput = useRef(null);

  function load() {
    api.get(`/products/${id}`).then((response) => setProduct(response.data.product)).catch((errorResponse) => setError(errorResponse.response?.data?.message || 'Unable to load product'));
    api.get(`/documents/${id}`)
      .then((response) => {
        setDocuments(response.data.documents);
        setDocumentListError('');
      })
      .catch((requestError) => {
        setDocuments([]);
        setDocumentListError(requestError.response?.data?.message || 'Unable to load receipts');
      });
    api.get(`/services/${id}`)
      .then((response) => {
        setRecords(response.data.records);
        setServiceListError('');
      })
      .catch((requestError) => {
        setRecords([]);
        setServiceListError(requestError.response?.data?.message || 'Unable to load service history');
      });
  }

  useEffect(() => { load(); }, [id]);

  async function removeProduct() {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      navigate('/products');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to delete product');
    }
  }

  async function uploadReceipt(event) {
    event.preventDefault();
    if (!receipt) return;

    const formData = new FormData();
    formData.append('receipt', receipt);

    setReceiptSuccess('');
    setReceiptError('');
    setUploadingReceipt(true);

    try {
      const response = await api.post(`/documents/${id}`, formData);
      setDocuments((currentDocuments) => [
        response.data.document,
        ...currentDocuments,
      ]);
      setReceipt(null);
      if (receiptInput.current) {
        receiptInput.current.value = '';
      }
      setReceiptSuccess(response.data.message || 'Receipt uploaded successfully');
    } catch (requestError) {
      setReceiptError(
        requestError.response?.data?.message ||
          'Receipt upload failed. Please try again.',
      );
    } finally {
      setUploadingReceipt(false);
    }
  }

  async function deleteDocument(documentId) {
    if (!window.confirm('Delete this receipt?')) return;
    setReceiptSuccess('');
    setReceiptError('');
    try {
      await api.delete(`/documents/${documentId}`);
      setDocuments((currentDocuments) =>
        currentDocuments.filter((document) => document._id !== documentId),
      );
      setReceiptSuccess('Receipt deleted successfully.');
    } catch (requestError) {
      setReceiptError(requestError.response?.data?.message || 'Unable to delete receipt');
    }
  }

  if (error) return <p className="rounded-lg bg-red-50 p-4 text-red-700">{error}</p>;
  if (!product) return <p className="text-slate-500">Loading product...</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">{product.productName}</h1>
          <p className="text-sm text-slate-500">{product.brand} • {product.category}</p>
        </div>
        <div className="flex gap-2">
          <Link to={`/products/edit/${id}`} className="btn-secondary">Edit</Link>
          <button onClick={removeProduct} className="btn-danger">Delete</button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold">Purchase Details</h2>
          <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
            <div><dt className="text-slate-500">Model</dt><dd>{product.modelNumber}</dd></div>
            <div><dt className="text-slate-500">Serial</dt><dd>{product.serialNumber || '-'}</dd></div>
            <div><dt className="text-slate-500">Purchase price</dt><dd>{product.purchasePrice}</dd></div>
            <div><dt className="text-slate-500">Purchase date</dt><dd>{new Date(product.purchaseDate).toLocaleDateString()}</dd></div>
            <div><dt className="text-slate-500">Warranty</dt><dd>{product.warrantyDuration} months</dd></div>
            <div><dt className="text-slate-500">Expiry</dt><dd>{new Date(product.warrantyExpiryDate).toLocaleDateString()}</dd></div>
          </dl>
          <div className="mt-4"><StatusBadge status={getWarrantyStatus(product.warrantyExpiryDate)} /></div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold">Receipts</h2>
          <form onSubmit={uploadReceipt} className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input ref={receiptInput} type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(event) => setReceipt(event.target.files[0] || null)} className="min-w-0 flex-1 text-sm" />
            <button disabled={!receipt || uploadingReceipt} className="btn-primary px-3">
              {uploadingReceipt ? 'Uploading...' : 'Upload'}
            </button>
          </form>
          {receiptSuccess && <p role="status" className="mt-3 text-sm text-green-700">{receiptSuccess}</p>}
          {receiptError && <p role="alert" className="mt-3 text-sm text-red-700">{receiptError}</p>}
          {documentListError && <p role="alert" className="mt-3 text-sm text-red-700">{documentListError}</p>}
          <div className="mt-4 space-y-2">
            {documents.map((document) => (
              <div key={document._id} className="flex items-center justify-between rounded-lg bg-slate-50 p-3 text-sm">
                <a href={document.fileUrl} target="_blank" rel="noreferrer" className="truncate font-medium text-blue-700">{document.fileName}</a>
                <button onClick={() => deleteDocument(document._id)} className="text-red-600">Delete</button>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-bold">Service History</h2>
        {serviceListError && <p role="alert" className="mt-3 text-sm text-red-700">{serviceListError}</p>}
        <div className="mt-4 space-y-3">
          {records.map((record) => (
            <div key={record._id} className="rounded-lg border border-slate-100 p-4">
              <p className="font-medium">{record.serviceCenter}</p>
              <p className="text-sm text-slate-500">{new Date(record.serviceDate).toLocaleDateString()} • Cost: {record.repairCost}</p>
              <p className="mt-2 text-sm">{record.problemDescription}</p>
            </div>
          ))}
          {records.length === 0 && <p className="text-sm text-slate-500">No service records.</p>}
        </div>
      </section>
    </div>
  );
}

export default ProductDetailsPage;
