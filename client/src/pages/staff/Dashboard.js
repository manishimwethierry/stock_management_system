import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export default function StaffDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/staff').then((res) => setData(res.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="d-flex justify-content-center py-5"><div className="spinner-border text-primary" /></div>;

  const { recentSales, myTotalSales, myRevenue, totalProducts, lowStockCount } = data;

  return (
    <div>
      <div className="mb-4">
        <h4 className="fw-bold mb-0">Welcome, {user?.name}! 👋</h4>
        <p className="text-muted mb-0">Here's your activity summary</p>
      </div>

      {/* Stats */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="card stat-card text-center">
            <div className="card-body">
              <div className="stat-icon bg-primary bg-opacity-10 mx-auto mb-2">
                <i className="bi bi-cart-check text-primary"></i>
              </div>
              <div className="fw-bold fs-5">{myTotalSales}</div>
              <div className="text-muted" style={{ fontSize: '0.8rem' }}>My Sales</div>
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card stat-card text-center">
            <div className="card-body">
              <div className="stat-icon bg-success bg-opacity-10 mx-auto mb-2">
                <i className="bi bi-cash-stack text-success"></i>
              </div>
              <div className="fw-bold fs-5">{formatCurrency(myRevenue)}</div>
              <div className="text-muted" style={{ fontSize: '0.8rem' }}>My Revenue</div>
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card stat-card text-center">
            <div className="card-body">
              <div className="stat-icon bg-info bg-opacity-10 mx-auto mb-2">
                <i className="bi bi-box-seam text-info"></i>
              </div>
              <div className="fw-bold fs-5">{totalProducts}</div>
              <div className="text-muted" style={{ fontSize: '0.8rem' }}>Total Products</div>
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card stat-card text-center">
            <div className="card-body">
              <div className="stat-icon bg-danger bg-opacity-10 mx-auto mb-2">
                <i className="bi bi-exclamation-triangle text-danger"></i>
              </div>
              <div className="fw-bold fs-5">{lowStockCount}</div>
              <div className="text-muted" style={{ fontSize: '0.8rem' }}>Low Stock</div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <Link to="/sales/record" className="card stat-card text-decoration-none text-dark h-100">
            <div className="card-body text-center py-4">
              <div className="bg-primary bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                style={{ width: 64, height: 64 }}>
                <i className="bi bi-cart-plus text-primary fs-3"></i>
              </div>
              <h6 className="fw-bold mb-1">Record Sale</h6>
              <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>Process a new sale transaction</p>
            </div>
          </Link>
        </div>
        <div className="col-md-4">
          <Link to="/stock/add" className="card stat-card text-decoration-none text-dark h-100">
            <div className="card-body text-center py-4">
              <div className="bg-success bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                style={{ width: 64, height: 64 }}>
                <i className="bi bi-arrow-up-circle text-success fs-3"></i>
              </div>
              <h6 className="fw-bold mb-1">Add Stock</h6>
              <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>Receive new inventory</p>
            </div>
          </Link>
        </div>
        <div className="col-md-4">
          <Link to="/products" className="card stat-card text-decoration-none text-dark h-100">
            <div className="card-body text-center py-4">
              <div className="bg-info bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                style={{ width: 64, height: 64 }}>
                <i className="bi bi-box-seam text-info fs-3"></i>
              </div>
              <h6 className="fw-bold mb-1">View Products</h6>
              <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>Browse all products</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Recent sales */}
      <div className="card table-card">
        <div className="card-header bg-white border-0 pt-3 pb-0 d-flex justify-content-between align-items-center">
          <h6 className="fw-bold mb-0">My Recent Sales</h6>
          <Link to="/sales/history" className="btn btn-sm btn-outline-primary">View All</Link>
        </div>
        <div className="card-body p-0">
          {recentSales.length === 0 ? (
            <p className="text-muted p-3 mb-0">No sales recorded yet. <Link to="/sales/record">Record your first sale</Link></p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead><tr><th>Product</th><th>Category</th><th>Qty</th><th>Total</th><th>Date</th></tr></thead>
                <tbody>
                  {recentSales.map((s) => (
                    <tr key={s._id}>
                      <td className="fw-semibold">{s.product?.name}</td>
                      <td><span className="badge bg-light text-dark">{s.product?.category}</span></td>
                      <td>{s.quantitySold}</td>
                      <td className="text-success">{formatCurrency(s.totalPrice)}</td>
                      <td style={{ fontSize: '0.8rem' }}>{formatDateTime(s.saleDate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
