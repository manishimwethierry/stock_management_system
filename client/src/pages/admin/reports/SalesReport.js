import React, { useEffect, useState } from 'react';
import api from '../../../utils/api';
import { formatCurrency, formatDateTime } from '../../../utils/formatters';

export default function SalesReport() {
  const [sales, setSales] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchReport = (start = '', end = '') => {
    setLoading(true);
    const params = start && end ? `?startDate=${start}&endDate=${end}` : '';
    api.get(`/reports/sales${params}`)
      .then((res) => {
        setSales(res.data.data);
        setTotalRevenue(res.data.totalRevenue);
        setTotalItems(res.data.totalItems);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchReport(); }, []);

  const handleFilter = (e) => {
    e.preventDefault();
    fetchReport(startDate, endDate);
  };

  const handleReset = () => {
    setStartDate('');
    setEndDate('');
    fetchReport();
  };

  return (
    <div>
      <div className="mb-4">
        <h4 className="fw-bold mb-0">Sales Report</h4>
        <p className="text-muted mb-0">View and filter all sales transactions</p>
      </div>

      {/* Filter */}
      <div className="card table-card mb-4">
        <div className="card-body">
          <form className="row g-2 align-items-end" onSubmit={handleFilter}>
            <div className="col-md-4">
              <label className="form-label">Start Date</label>
              <input type="date" className="form-control" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="col-md-4">
              <label className="form-label">End Date</label>
              <input type="date" className="form-control" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
            <div className="col-md-4 d-flex gap-2">
              <button type="submit" className="btn btn-primary">Filter</button>
              <button type="button" className="btn btn-outline-secondary" onClick={handleReset}>Reset</button>
            </div>
          </form>
        </div>
      </div>

      {/* Summary */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card stat-card text-center">
            <div className="card-body">
              <div className="text-muted mb-1">Total Transactions</div>
              <div className="fw-bold fs-4">{sales.length}</div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card stat-card text-center">
            <div className="card-body">
              <div className="text-muted mb-1">Total Items Sold</div>
              <div className="fw-bold fs-4">{totalItems}</div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card stat-card text-center">
            <div className="card-body">
              <div className="text-muted mb-1">Total Revenue</div>
              <div className="fw-bold fs-4 text-success">{formatCurrency(totalRevenue)}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="card table-card">
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-4"><div className="spinner-border text-primary" /></div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr><th>Date</th><th>Product</th><th>Category</th><th>Qty</th><th>Total</th><th>Sold By</th></tr>
                </thead>
                <tbody>
                  {sales.map((s) => (
                    <tr key={s._id}>
                      <td style={{ fontSize: '0.85rem' }}>{formatDateTime(s.saleDate)}</td>
                      <td className="fw-semibold">{s.product?.name}</td>
                      <td><span className="badge bg-light text-dark">{s.product?.category}</span></td>
                      <td>{s.quantitySold}</td>
                      <td className="text-success fw-semibold">{formatCurrency(s.totalPrice)}</td>
                      <td>{s.soldBy?.name}</td>
                    </tr>
                  ))}
                  {sales.length === 0 && (
                    <tr><td colSpan="6" className="text-center text-muted py-4">No sales found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
