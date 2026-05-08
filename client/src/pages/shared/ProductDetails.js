import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDateTime, getStockBadge } from '../../utils/formatters';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/products/${id}`)
      .then((res) => { setProduct(res.data.data); setHistory(res.data.history); })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary" /></div>;
  if (!product) return <div className="text-center py-5 text-muted">Product not found</div>;

  const badge = getStockBadge(product.quantity, product.minStockLevel);
  const isAdmin = user?.role === 'admin';

  return (
    <div>
      <div className="d-flex align-items-center mb-4">
        <button className="btn btn-outline-secondary me-3" onClick={() => navigate(-1)}>
          <i className="bi bi-arrow-left"></i>
        </button>
        <div className="flex-grow-1">
          <h4 className="fw-bold mb-0">{product.name}</h4>
          <p className="text-muted mb-0">{product.category}</p>
        </div>
        {isAdmin && (
          <Link to={`/products/edit/${product._id}`} className="btn btn-outline-primary">
            <i className="bi bi-pencil me-1"></i> Edit
          </Link>
        )}
      </div>

      <div className="row g-4 mb-4">
        <div className="col-md-4">
          <div className="card table-card">
            <div className="card-body">
              <h6 className="fw-bold mb-3">Product Info</h6>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Price</span>
                <span className="fw-semibold">{formatCurrency(product.price)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Current Stock</span>
                <span className="fw-bold fs-5">{product.quantity}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Min Stock Level</span>
                <span>{product.minStockLevel}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Stock Value</span>
                <span className="text-success fw-semibold">{formatCurrency(product.price * product.quantity)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Supplier</span>
                <span>{product.supplier?.name || '—'}</span>
              </div>
              {product.barcode && (
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Barcode</span>
                  <span>{product.barcode}</span>
                </div>
              )}
              <div className="d-flex justify-content-between">
                <span className="text-muted">Status</span>
                <span className={`badge ${badge.cls}`}>{badge.label}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-8">
          <div className="card table-card">
            <div className="card-header bg-white border-0 pt-3 pb-0">
              <h6 className="fw-bold mb-0">Stock History</h6>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive" style={{ maxHeight: 350, overflowY: 'auto' }}>
                <table className="table table-hover mb-0">
                  <thead>
                    <tr><th>Date</th><th>Type</th><th>Qty</th><th>Before</th><th>After</th><th>By</th><th>Notes</th></tr>
                  </thead>
                  <tbody>
                    {history.map((h) => (
                      <tr key={h._id}>
                        <td style={{ fontSize: '0.8rem' }}>{formatDateTime(h.date)}</td>
                        <td>
                          <span className={`badge ${h.type === 'in' ? 'bg-success' : 'bg-danger'}`}>
                            {h.type === 'in' ? '↑ IN' : '↓ OUT'}
                          </span>
                        </td>
                        <td className="fw-semibold">{h.quantity}</td>
                        <td>{h.previousQty}</td>
                        <td>{h.newQty}</td>
                        <td>{h.recordedBy?.name}</td>
                        <td style={{ fontSize: '0.8rem' }}>{h.notes || '—'}</td>
                      </tr>
                    ))}
                    {history.length === 0 && (
                      <tr><td colSpan="7" className="text-center text-muted py-3">No history yet</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="d-flex gap-2">
        <Link to="/stock/add" className="btn btn-success">
          <i className="bi bi-arrow-up-circle me-1"></i> Add Stock
        </Link>
        <Link to="/sales/record" className="btn btn-primary">
          <i className="bi bi-cart-plus me-1"></i> Record Sale
        </Link>
      </div>
    </div>
  );
}
