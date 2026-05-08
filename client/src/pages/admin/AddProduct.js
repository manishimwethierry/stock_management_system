import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function AddProduct() {
  const navigate = useNavigate();
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState({
    name: '', category: '', price: '', quantity: '', barcode: '', minStockLevel: '20', supplier: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/suppliers').then((res) => setSuppliers(res.data.data));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/products', {
        ...form,
        price: parseFloat(form.price),
        quantity: parseInt(form.quantity) || 0,
        minStockLevel: parseInt(form.minStockLevel) || 20,
        supplier: form.supplier || null,
      });
      toast.success('Product added successfully!');
      navigate('/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add product');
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
          <h4 className="fw-bold mb-0">Add New Product</h4>
          <p className="text-muted mb-0">Fill in the product details below</p>
        </div>
      </div>

      <div className="card table-card">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-semibold">Product Name *</label>
                <input type="text" name="name" className="form-control" value={form.name} onChange={handleChange} required />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Category *</label>
                <input type="text" name="category" className="form-control" placeholder="e.g. Electronics, Accessories"
                  value={form.category} onChange={handleChange} required />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-semibold">Price (RWF) *</label>
                <input type="number" name="price" className="form-control" min="0" step="0.01"
                  value={form.price} onChange={handleChange} required />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-semibold">Initial Quantity</label>
                <input type="number" name="quantity" className="form-control" min="0"
                  value={form.quantity} onChange={handleChange} />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-semibold">Min Stock Level</label>
                <input type="number" name="minStockLevel" className="form-control" min="0"
                  value={form.minStockLevel} onChange={handleChange} />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Barcode</label>
                <input type="text" name="barcode" className="form-control" placeholder="Optional"
                  value={form.barcode} onChange={handleChange} />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Supplier</label>
                <select name="supplier" className="form-select" value={form.supplier} onChange={handleChange}>
                  <option value="">— Select Supplier —</option>
                  {suppliers.map((s) => (
                    <option key={s._id} value={s._id}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 d-flex gap-2">
              <button type="submit" className="btn btn-primary px-4" disabled={saving}>
                {saving ? <><span className="spinner-border spinner-border-sm me-2" />Saving...</> : 'Add Product'}
              </button>
              <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/products')}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
