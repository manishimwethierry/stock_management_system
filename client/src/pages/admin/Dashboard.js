import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend, ArcElement,
} from 'chart.js';
import api from '../../utils/api';
import { formatCurrency, formatDateTime, getStockBadge } from '../../utils/formatters';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/admin')
      .then((res) => setData(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="d-flex justify-content-center py-5">
      <div className="spinner-border text-primary" />
    </div>
  );

  const { stats, lowStockProducts, recentSales, topProducts, salesTrend, salesByCategory } = data;

  const barData = {
    labels: salesTrend.map((d) => d.date),
    datasets: [{
      label: 'Revenue (RWF)',
      data: salesTrend.map((d) => d.revenue),
      backgroundColor: 'rgba(13, 110, 253, 0.7)',
      borderRadius: 6,
    }],
  };

  const doughnutData = {
    labels: salesByCategory.map((c) => c._id),
    datasets: [{
      data: salesByCategory.map((c) => c.totalRevenue),
      backgroundColor: ['#0d6efd', '#198754', '#ffc107', '#dc3545', '#6f42c1', '#0dcaf0'],
    }],
  };

  const statCards = [
    { label: 'Total Products', value: stats.totalProducts, icon: 'bi-box-seam', color: 'primary' },
    { label: 'Total Users', value: stats.totalUsers, icon: 'bi-people', color: 'success' },
    { label: 'Total Suppliers', value: stats.totalSuppliers, icon: 'bi-truck', color: 'warning' },
    { label: 'Total Sales', value: stats.totalSalesCount, icon: 'bi-cart-check', color: 'info' },
    { label: 'Stock Value', value: formatCurrency(stats.totalStockValue), icon: 'bi-archive', color: 'secondary' },
    { label: 'Total Revenue', value: formatCurrency(stats.totalRevenue), icon: 'bi-cash-stack', color: 'danger' },
  ];

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h4 className="fw-bold mb-0">Admin Dashboard</h4>
          <p className="text-muted mb-0">Welcome back! Here's what's happening.</p>
        </div>
        <Link to="/products/add" className="btn btn-primary">
          <i className="bi bi-plus-lg me-1"></i> Add Product
        </Link>
      </div>

      {/* Stat cards */}
      <div className="row g-3 mb-4">
        {statCards.map((card) => (
          <div key={card.label} className="col-6 col-md-4 col-xl-2">
            <div className="card stat-card h-100">
              <div className="card-body">
                <div className={`stat-icon bg-${card.color} bg-opacity-10 mb-2`}>
                  <i className={`bi ${card.icon} text-${card.color}`}></i>
                </div>
                <div className="fw-bold fs-5">{card.value}</div>
                <div className="text-muted" style={{ fontSize: '0.8rem' }}>{card.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="row g-3 mb-4">
        <div className="col-md-8">
          <div className="card table-card">
            <div className="card-header bg-white border-0 pt-3 pb-0">
              <h6 className="fw-bold mb-0">7-Day Sales Trend</h6>
            </div>
            <div className="card-body">
              <Bar data={barData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card table-card h-100">
            <div className="card-header bg-white border-0 pt-3 pb-0">
              <h6 className="fw-bold mb-0">Sales by Category</h6>
            </div>
            <div className="card-body d-flex align-items-center justify-content-center">
              {salesByCategory.length > 0
                ? <Doughnut data={doughnutData} options={{ responsive: true }} />
                : <p className="text-muted">No data yet</p>}
            </div>
          </div>
        </div>
      </div>

      {/* Low stock + Recent sales */}
      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="card table-card">
            <div className="card-header bg-white border-0 pt-3 pb-0 d-flex justify-content-between align-items-center">
              <h6 className="fw-bold mb-0">⚠️ Low Stock Alerts</h6>
              <Link to="/products" className="btn btn-sm btn-outline-primary">View All</Link>
            </div>
            <div className="card-body p-0">
              {lowStockProducts.length === 0 ? (
                <p className="text-muted p-3 mb-0">All products are well stocked!</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead><tr><th>Product</th><th>Qty</th><th>Min</th><th>Status</th></tr></thead>
                    <tbody>
                      {lowStockProducts.map((p) => {
                        const badge = getStockBadge(p.quantity, p.minStockLevel);
                        return (
                          <tr key={p._id}>
                            <td><Link to={`/products/${p._id}`} className="text-decoration-none fw-semibold">{p.name}</Link></td>
                            <td>{p.quantity}</td>
                            <td>{p.minStockLevel}</td>
                            <td><span className={`badge ${badge.cls}`}>{badge.label}</span></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card table-card">
            <div className="card-header bg-white border-0 pt-3 pb-0 d-flex justify-content-between align-items-center">
              <h6 className="fw-bold mb-0">Recent Sales</h6>
              <Link to="/sales/history" className="btn btn-sm btn-outline-primary">View All</Link>
            </div>
            <div className="card-body p-0">
              {recentSales.length === 0 ? (
                <p className="text-muted p-3 mb-0">No sales recorded yet.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead><tr><th>Product</th><th>Qty</th><th>Total</th><th>Date</th></tr></thead>
                    <tbody>
                      {recentSales.map((s) => (
                        <tr key={s._id}>
                          <td className="fw-semibold">{s.product?.name}</td>
                          <td>{s.quantitySold}</td>
                          <td>{formatCurrency(s.totalPrice)}</td>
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
      </div>

      {/* Top products */}
      <div className="card table-card">
        <div className="card-header bg-white border-0 pt-3 pb-0">
          <h6 className="fw-bold mb-0">🏆 Top Selling Products</h6>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead><tr><th>#</th><th>Product</th><th>Category</th><th>Units Sold</th><th>Revenue</th></tr></thead>
              <tbody>
                {topProducts.map((p, i) => (
                  <tr key={p._id}>
                    <td><span className="badge bg-primary">{i + 1}</span></td>
                    <td className="fw-semibold">{p.name}</td>
                    <td><span className="badge bg-light text-dark">{p.category}</span></td>
                    <td>{p.totalSold}</td>
                    <td>{formatCurrency(p.totalRevenue)}</td>
                  </tr>
                ))}
                {topProducts.length === 0 && (
                  <tr><td colSpan="5" className="text-center text-muted py-3">No sales data yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
