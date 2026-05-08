import React, { useEffect, useState } from 'react';
import api from '../../../utils/api';
import { formatCurrency, getStockBadge } from '../../../utils/formatters';

export default function InventoryReport() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reports/inventory').then((res) => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary" /></div>;

  const { data: products, categorySummary, totalStockValue, totalProducts, lowStockCount } = data;

  return (
    <div>
      <div className="mb-4">
        <h4 className="fw-bold mb-0">Inventory Report</h4>
        <p className="text-muted mb-0">Current stock levels and category breakdown</p>
      </div>

      {/* Summary */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card stat-card text-center">
            <div className="card-body">
              <div className="text-muted mb-1">Total Products</div>
              <div className="fw-bold fs-4">{totalProducts}</div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card stat-card text-center">
            <div className="card-body">
              <div className="text-muted mb-1">Low Stock Items</div>
              <div className="fw-bold fs-4 text-danger">{lowStockCount}</div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card stat-card text-center">
            <div className="card-body">
              <div className="text-muted mb-1">Total Stock Value</div>
              <div className="fw-bold fs-4 text-success">{formatCurrency(totalStockValue)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Category summary */}
      <div className="card table-card mb-4">
        <div className="card-header bg-white border-0 pt-3 pb-0">
          <h6 className="fw-bold mb-0">Category Summary</h6>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead><tr><th>Category</th><th>Products</th><th>Total Qty</th><th>Total Value</th></tr></thead>
              <tbody>
                {categorySummary.map((c) => (
                  <tr key={c.category}>
                    <td className="fw-semibold">{c.category}</td>
                    <td>{c.productCount}</td>
                    <td>{c.totalQuantity}</td>
                    <td className="text-success">{formatCurrency(c.totalValue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* All products */}
      <div className="card table-card">
        <div className="card-header bg-white border-0 pt-3 pb-0">
          <h6 className="fw-bold mb-0">All Products</h6>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Qty</th><th>Value</th><th>Status</th></tr></thead>
              <tbody>
                {products.map((p) => {
                  const badge = getStockBadge(p.quantity, p.minStockLevel);
                  return (
                    <tr key={p._id}>
                      <td className="fw-semibold">{p.name}</td>
                      <td><span className="badge bg-light text-dark">{p.category}</span></td>
                      <td>{formatCurrency(p.price)}</td>
                      <td>{p.quantity}</td>
                      <td>{formatCurrency(p.price * p.quantity)}</td>
                      <td><span className={`badge ${badge.cls}`}>{badge.label}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
