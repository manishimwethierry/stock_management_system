import React, { useEffect, useState } from 'react';
import api from '../../../utils/api';
import { formatCurrency } from '../../../utils/formatters';

export default function ProfitReport() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchReport = (start = '', end = '') => {
    setLoading(true);
    const params = start && end ? `?startDate=${start}&endDate=${end}` : '';
    api.get(`/reports/profit${params}`).then((res) => setData(res.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchReport(); }, []);

  const handleFilter = (e) => { e.preventDefault(); fetchReport(startDate, endDate); };
  const handleReset = () => { setStartDate(''); setEndDate(''); fetchReport(); };

  return (
    <div>
      <div className="mb-4">
        <h4 className="fw-bold mb-0">Profit / Loss Report</h4>
        <p className="text-muted mb-0">Revenue breakdown by month</p>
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

      {loading ? (
        <div className="text-center py-5"><div className="spinner-border text-primary" /></div>
      ) : data && (
        <>
          <div className="row g-3 mb-4">
            <div className="col-md-4">
              <div className="card stat-card text-center">
                <div className="card-body">
                  <div className="text-muted mb-1">Total Revenue</div>
                  <div className="fw-bold fs-4 text-success">{formatCurrency(data.totalRevenue)}</div>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card stat-card text-center">
                <div className="card-body">
                  <div className="text-muted mb-1">Total Items Sold</div>
                  <div className="fw-bold fs-4">{data.totalItems}</div>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card stat-card text-center">
                <div className="card-body">
                  <div className="text-muted mb-1">Avg Sale Value</div>
                  <div className="fw-bold fs-4">{formatCurrency(data.avgSaleValue)}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="card table-card">
            <div className="card-header bg-white border-0 pt-3 pb-0">
              <h6 className="fw-bold mb-0">Monthly Breakdown</h6>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead><tr><th>Month</th><th>Transactions</th><th>Items Sold</th><th>Revenue</th></tr></thead>
                  <tbody>
                    {data.monthlyBreakdown.map((m) => (
                      <tr key={m.month}>
                        <td className="fw-semibold">{m.month}</td>
                        <td>{m.count}</td>
                        <td>{m.items}</td>
                        <td className="text-success fw-semibold">{formatCurrency(m.revenue)}</td>
                      </tr>
                    ))}
                    {data.monthlyBreakdown.length === 0 && (
                      <tr><td colSpan="4" className="text-center text-muted py-4">No data available</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
