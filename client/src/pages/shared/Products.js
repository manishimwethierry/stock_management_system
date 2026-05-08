import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { formatCurrency, getStockBadge } from '../../utils/formatters';

export default function Products() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [categories, setCategories] = useState([]);

  const fetchProducts = () => {
    api.get('/products').then((res) => {
      setProducts(res.data.data);
      setFiltered(res.data.data);
      const cats = [...new Set(res.data.data.map((p) => p.category))];
      setCategories(cats);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { fetchProducts(); }, []);

  useEffect(() => {
    let result = products;
    if (search) result = result.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));
    if (categoryFilter) result = result.filter((p) => p.category === categoryFilter);
    setFiltered(result);
  }, [search, categoryFilter, products]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete product "${name}"?`)) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const isAdmin = user?.role === 'admin';

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h4 className="fw-bold mb-0">Products</h4>
          <p className="text-muted mb-0">{filtered.length} of {products.length} products</p>
        </div>
        {isAdmin && (
          <Link to="/products/add" className="btn btn-primary">
            <i className="bi bi-plus-lg me-1"></i> Add Product
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="card table-card mb-4">
        <div className="card-body">
          <div className="row g-2">
            <div className="col-md-6">
              <div className="input-group">
                <span className="input-group-text"><i className="bi bi-search"></i></span>
                <input type="text" className="form-control" placeholder="Search products..."
                  value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
            </div>
            <div className="col-md-4">
              <select className="form-select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                <option value="">All Categories</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="col-md-2">
              <button className="btn btn-outline-secondary w-100" onClick={() => { setSearch(''); setCategoryFilter(''); }}>
                Reset
              </button>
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
                  <tr>
                    <th>Product</th><th>Category</th><th>Price</th><th>Qty</th>
                    <th>Min Level</th><th>Supplier</th><th>Status</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => {
                    const badge = getStockBadge(p.quantity, p.minStockLevel);
                    return (
                      <tr key={p._id}>
                        <td>
                          <Link to={`/products/${p._id}`} className="fw-semibold text-decoration-none">{p.name}</Link>
                          {p.barcode && <div className="text-muted" style={{ fontSize: '0.75rem' }}>#{p.barcode}</div>}
                        </td>
                        <td><span className="badge bg-light text-dark">{p.category}</span></td>
                        <td>{formatCurrency(p.price)}</td>
                        <td className="fw-semibold">{p.quantity}</td>
                        <td>{p.minStockLevel}</td>
                        <td>{p.supplier?.name || '—'}</td>
                        <td><span className={`badge ${badge.cls}`}>{badge.label}</span></td>
                        <td>
                          <Link to={`/products/${p._id}`} className="btn btn-sm btn-outline-info me-1">
                            <i className="bi bi-eye"></i>
                          </Link>
                          {isAdmin && (
                            <>
                              <button className="btn btn-sm btn-outline-primary me-1" onClick={() => navigate(`/products/edit/${p._id}`)}>
                                <i className="bi bi-pencil"></i>
                              </button>
                              <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(p._id, p.name)}>
                                <i className="bi bi-trash"></i>
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {filtered.length === 0 && (
                    <tr><td colSpan="8" className="text-center text-muted py-4">No products found</td></tr>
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
