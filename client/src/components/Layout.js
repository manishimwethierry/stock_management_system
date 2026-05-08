import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import socket from '../utils/socket';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    socket.connect();

    socket.on('lowStockAlert', ({ productName, currentQty }) => {
      toast.error(`⚠️ Low stock: ${productName} (${currentQty} left)`, { duration: 6000 });
    });

    socket.on('saleRecorded', ({ productName, quantitySold }) => {
      toast.success(`Sale: ${quantitySold}x ${productName}`);
    });

    socket.on('stockUpdated', ({ productName, newQuantity }) => {
      toast.success(`Stock updated: ${productName} → ${newQuantity}`);
    });

    return () => {
      socket.off('lowStockAlert');
      socket.off('saleRecorded');
      socket.off('stockUpdated');
      socket.disconnect();
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('Logged out successfully');
  };

  const isAdmin = user?.role === 'admin';

  return (
    <div>
      {/* Sidebar */}
      <nav className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="d-flex align-items-center gap-2">
            <div className="bg-primary rounded p-1">
              <i className="bi bi-box-seam text-white fs-5"></i>
            </div>
            <div>
              <h5>Thierry Tech</h5>
              <small>Stock Management</small>
            </div>
          </div>
        </div>

        <div className="py-2">
          {/* Dashboard */}
          <div className="nav-section">Dashboard</div>
          {isAdmin ? (
            <NavLink to="/admin/dashboard" className="nav-link" onClick={() => setSidebarOpen(false)}>
              <i className="bi bi-speedometer2"></i> Admin Dashboard
            </NavLink>
          ) : (
            <NavLink to="/staff/dashboard" className="nav-link" onClick={() => setSidebarOpen(false)}>
              <i className="bi bi-speedometer2"></i> Dashboard
            </NavLink>
          )}

          {/* Inventory */}
          <div className="nav-section">Inventory</div>
          <NavLink to="/products" className="nav-link" onClick={() => setSidebarOpen(false)}>
            <i className="bi bi-box-seam"></i> Products
          </NavLink>
          {isAdmin && (
            <NavLink to="/products/add" className="nav-link" onClick={() => setSidebarOpen(false)}>
              <i className="bi bi-plus-circle"></i> Add Product
            </NavLink>
          )}
          <NavLink to="/stock/add" className="nav-link" onClick={() => setSidebarOpen(false)}>
            <i className="bi bi-arrow-up-circle"></i> Add Stock
          </NavLink>

          {/* Sales */}
          <div className="nav-section">Sales</div>
          <NavLink to="/sales/record" className="nav-link" onClick={() => setSidebarOpen(false)}>
            <i className="bi bi-cart-plus"></i> Record Sale
          </NavLink>
          <NavLink to="/sales/history" className="nav-link" onClick={() => setSidebarOpen(false)}>
            <i className="bi bi-clock-history"></i> Sales History
          </NavLink>

          {/* Admin only */}
          {isAdmin && (
            <>
              <div className="nav-section">Management</div>
              <NavLink to="/admin/users" className="nav-link" onClick={() => setSidebarOpen(false)}>
                <i className="bi bi-people"></i> Users
              </NavLink>
              <NavLink to="/admin/suppliers" className="nav-link" onClick={() => setSidebarOpen(false)}>
                <i className="bi bi-truck"></i> Suppliers
              </NavLink>

              <div className="nav-section">Reports</div>
              <NavLink to="/reports/sales" className="nav-link" onClick={() => setSidebarOpen(false)}>
                <i className="bi bi-bar-chart"></i> Sales Report
              </NavLink>
              <NavLink to="/reports/inventory" className="nav-link" onClick={() => setSidebarOpen(false)}>
                <i className="bi bi-clipboard-data"></i> Inventory
              </NavLink>
              <NavLink to="/reports/profit" className="nav-link" onClick={() => setSidebarOpen(false)}>
                <i className="bi bi-graph-up-arrow"></i> Profit/Loss
              </NavLink>
              <NavLink to="/reports/most-sold" className="nav-link" onClick={() => setSidebarOpen(false)}>
                <i className="bi bi-trophy"></i> Most Sold
              </NavLink>
            </>
          )}
        </div>

        {/* User info at bottom */}
        <div className="mt-auto p-3 border-top border-secondary">
          <div className="d-flex align-items-center gap-2 mb-2">
            <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center"
              style={{ width: 32, height: 32 }}>
              <span className="text-white fw-bold" style={{ fontSize: '0.8rem' }}>
                {user?.name?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <div className="text-white" style={{ fontSize: '0.8rem', fontWeight: 600 }}>{user?.name}</div>
              <div style={{ fontSize: '0.7rem', color: '#adb5bd' }}>{user?.role}</div>
            </div>
          </div>
          <button className="btn btn-sm btn-outline-secondary w-100" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right me-1"></i> Logout
          </button>
        </div>
      </nav>

      {/* Main content */}
      <div className="main-content">
        {/* Topbar */}
        <div className="topbar d-flex align-items-center justify-content-between">
          <button className="btn btn-sm btn-light d-md-none" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <i className="bi bi-list fs-5"></i>
          </button>
          <div className="d-flex align-items-center gap-2 ms-auto">
            <span className="badge bg-primary">{user?.role}</span>
            <span className="text-muted" style={{ fontSize: '0.875rem' }}>{user?.name}</span>
          </div>
        </div>

        {/* Page content */}
        <div className="page-content">
          <Outlet />
        </div>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="position-fixed inset-0 bg-dark bg-opacity-50 d-md-none"
          style={{ zIndex: 999 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
