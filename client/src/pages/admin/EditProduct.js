import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([api.get(`/products/${id}`), api.get('/suppliers')]).then(([pRes, sRes]) => {
      const p = pRes.data.data;
      setForm({
        name: p.name, category: p.category, price: p.price, barcode: p.barcode || '',
        minStockLevel: p.minStockLevel, supplier: p.supplier?._id || '',
      });
      setSuppliers(sRes.data.data);
    });
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/products/${id}`, {
        ...form,
        price: parseFloat(form.price),
        minStockLevel: parseInt(form.minStockLevel),
        supplier: form.supplier || null,
      });
      toast.success('Product updated!');
      navigate('/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <div className="text-center py-5"><div className="spinner-border text-primary" /></div>;

  return (
    <div>
      <div className="d-flex align-items-center mb-4">
        <button className="btn btn-outline-secondary me-3" onClick={() => navigate(-1)}>
          <i className="bi bi-arrow-left"></i>
        </button>
        <div>
          <h4 className="fw-bold mb-0">Edit Product</h4>
          <p className="text-muted mb-0">Update product details (quantity managed via Add Stock)</p>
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
                <input type="text" name="category" className="form-control" value={form.category} onChange={handleChange} required />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-semibold">Price (RWF) *</label>
                <input type="number" name="price" className="form-control" min="0" step="0.01" value={form.price} onChange={handleChange} required />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-semibold">Min Stock Level</label>
                <input type="number" name="minStockLevel" className="form-control" min="0" value={form.minStockLevel} onChange={handleChange} />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-semibold">Barcode</label>
                <input type="text" name="barcode" className="form-control" value={form.barcode} onChange={handleChange} />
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
                {saving ? <><span className="spinner-border spinner-border-sm me-2" />Saving...</> : 'Update Product'}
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
