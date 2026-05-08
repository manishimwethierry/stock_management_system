import React, { useEffect, useState } from 'react';
import api from '../../../utils/api';
import { formatCurrency } from '../../../utils/formatters';

export default function MostSoldReport() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reports/most-sold').then((res) => setData(res.data.data)).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-4">
        <h4 className="fw-bold mb-0">🏆 Most Sold Products</h4>
        <p className="text-muted mb-0">Top 20 best-selling products of all time</p>
      </div>

      <div className="card table-card">
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-4"><div className="spinner-border text-primary" /></div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr><th>Rank</th><th>Product</th><th>Category</th><th>Units Sold</th><th>Total Revenue</th></tr>
                </thead>
                <tbody>
                  {data.map((p, i) => (
                    <tr key={p.productId}>
                      <td>
                        <span className={`badge ${i < 3 ? 'bg-warning text-dark' : 'bg-primary'}`}>
                          #{i + 1}
                        </span>
                      </td>
                      <td className="fw-semibold">{p.name}</td>
                      <td><span className="badge bg-light text-dark">{p.category}</span></td>
                      <td>{p.totalSold}</td>
                      <td className="text-success fw-semibold">{formatCurrency(p.totalRevenue)}</td>
                    </tr>
                  ))}
                  {data.length === 0 && (
                    <tr><td colSpan="5" className="text-center text-muted py-4">No sales data yet</td></tr>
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
