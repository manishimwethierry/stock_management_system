import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { formatCurrency, getStockBadge } from '../../utils/formatters';

export default function RecordSale() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ productId: '', quantitySold: '', notes: '' });
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/products').then((res) => setProducts(res.data.data));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (name === 'productId') {
      const p = products.find((p) => p._id === value);
      setSelectedProduct(p || null);
    }
  };

  const totalPrice = selectedProduct && form.quantitySold
    ? selectedProduct.price * parseInt(form.quantitySold || 0)
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/sales', form);
      toast.success('Sale recorded successfully!');
      navigate('/sales/history');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to record sale');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="d-flex align-items-center mb-4">
        <button className="btn btn-outline-secondary me-3" onClick={() => navigate(-1)}>
          <i className="bi bi-arrow-left"></i>
        </button>
        <div>
          <h4 className="fw-bold mb-0">Record Sale</h4>
          <p className="text-muted mb-0">Process a new sales transaction</p>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-md-7">
          <div className="card table-card">
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Select Product *</label>
                  <select name="productId" className="form-select" value={form.productId} onChange={handleChange} required>
                    <option value="">— Choose a product —</option>
                    {products.map((p) => (
                      <option key={p._id} value={p._id} disabled={p.quantity === 0}>
                        {p.name} — {p.category} (Stock: {p.quantity})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Quantity *</label>
                  <input
                    type="number"
                    name="quantitySold"
                    className="form-control"
                    min="1"
                    max={selectedProduct?.quantity || undefined}
                    value={form.quantitySold}
                    onChange={handleChange}
                    required
                  />
                  {selectedProduct && (
                    <div className="form-text">Available: {selectedProduct.quantity} units</div>
                  )}
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold">Notes</label>
                  <textarea name="notes" className="form-control" rows="2" placeholder="Optional notes..."
                    value={form.notes} onChange={handleChange}></textarea>
                </div>

                <button type="submit" className="btn btn-primary px-4" disabled={saving}>
                  {saving ? <><span className="spinner-border spinner-border-sm me-2" />Processing...</> : 'Record Sale'}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Product info panel */}
        <div className="col-md-5">
          {selectedProduct ? (
            <div className="card table-card">
              <div className="card-header bg-white border-0 pt-3 pb-0">
                <h6 className="fw-bold mb-0">Product Details</h6>
              </div>
              <div className="card-body">
                <h5 className="fw-bold">{selectedProduct.name}</h5>
                <p className="text-muted mb-3">{selectedProduct.category}</p>
                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <div className="bg-light rounded p-2 text-center">
                      <div className="text-muted" style={{ fontSize: '0.75rem' }}>Unit Price</div>
                      <div className="fw-bold">{formatCurrency(selectedProduct.price)}</div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="bg-light rounded p-2 text-center">
                      <div className="text-muted" style={{ fontSize: '0.75rem' }}>In Stock</div>
                      <div className="fw-bold">{selectedProduct.quantity}</div>
                    </div>
                  </div>
                </div>
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-muted">Stock Status</span>
                  {(() => {
                    const badge = getStockBadge(selectedProduct.quantity, selectedProduct.minStockLevel);
                    return <span className={`badge ${badge.cls}`}>{badge.label}</span>;
                  })()}
                </div>
                {form.quantitySold > 0 && (
                  <div className="mt-3 p-3 bg-primary bg-opacity-10 rounded">
                    <div className="text-muted mb-1" style={{ fontSize: '0.85rem' }}>Total Amount</div>
                    <div className="fw-bold fs-4 text-primary">{formatCurrency(totalPrice)}</div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="card table-card">
              <div className="card-body text-center py-5 text-muted">
                <i className="bi bi-box-seam fs-1 mb-2 d-block opacity-25"></i>
                Select a product to see details
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
