import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export default function SalesHistory() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchSales = (start = '', end = '') => {
    setLoading(true);
    const params = start && end ? `?startDate=${start}&endDate=${end}&limit=200` : '?limit=200';
    api.get(`/sales${params}`).then((res) => setSales(res.data.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchSales(); }, []);

  const handleFilter = (e) => { e.preventDefault(); fetchSales(startDate, endDate); };
  const handleReset = () => { setStartDate(''); setEndDate(''); fetchSales(); };

  const totalRevenue = sales.reduce((sum, s) => sum + s.totalPrice, 0);

  return (
    <div>
      <div className="mb-4">
        <h4 className="fw-bold mb-0">Sales History</h4>
        <p className="text-muted mb-0">{sales.length} transactions — Total: {formatCurrency(totalRevenue)}</p>
      </div>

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

      <div className="card table-card">
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-4"><div className="spinner-border text-primary" /></div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr><th>Date</th><th>Product</th><th>Category</th><th>Qty</th><th>Total</th><th>Sold By</th><th>Notes</th></tr>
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
                      <td style={{ fontSize: '0.8rem' }}>{s.notes || '—'}</td>
                    </tr>
                  ))}
                  {sales.length === 0 && (
                    <tr><td colSpan="7" className="text-center text-muted py-4">No sales found</td></tr>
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
