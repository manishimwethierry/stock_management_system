import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Auth pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Layout
import Layout from './components/Layout';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import Users from './pages/admin/Users';
import Suppliers from './pages/admin/Suppliers';
import AddProduct from './pages/admin/AddProduct';
import EditProduct from './pages/admin/EditProduct';
import SalesReport from './pages/admin/reports/SalesReport';
import InventoryReport from './pages/admin/reports/InventoryReport';
import ProfitReport from './pages/admin/reports/ProfitReport';
import MostSoldReport from './pages/admin/reports/MostSoldReport';

// Staff pages
import StaffDashboard from './pages/staff/Dashboard';
import RecordSale from './pages/staff/RecordSale';
import AddStock from './pages/staff/AddStock';

// Shared pages
import Products from './pages/shared/Products';
import ProductDetails from './pages/shared/ProductDetails';
import SalesHistory from './pages/shared/SalesHistory';
import NotFound from './pages/shared/NotFound';

// Route guards
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner-overlay"><div className="spinner-border text-primary" /></div>;
  return user ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner-overlay"><div className="spinner-border text-primary" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/staff/dashboard" replace />;
  return children;
};

const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner-overlay"><div className="spinner-border text-primary" /></div>;
  if (user) return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/staff/dashboard'} replace />;
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Guest routes */}
      <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

      {/* Protected routes inside Layout */}
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        {/* Root redirect */}
        <Route index element={<RootRedirect />} />

        {/* Admin routes */}
        <Route path="admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="admin/users" element={<AdminRoute><Users /></AdminRoute>} />
        <Route path="admin/suppliers" element={<AdminRoute><Suppliers /></AdminRoute>} />
        <Route path="products/add" element={<AdminRoute><AddProduct /></AdminRoute>} />
        <Route path="products/edit/:id" element={<AdminRoute><EditProduct /></AdminRoute>} />
        <Route path="reports/sales" element={<AdminRoute><SalesReport /></AdminRoute>} />
        <Route path="reports/inventory" element={<AdminRoute><InventoryReport /></AdminRoute>} />
        <Route path="reports/profit" element={<AdminRoute><ProfitReport /></AdminRoute>} />
        <Route path="reports/most-sold" element={<AdminRoute><MostSoldReport /></AdminRoute>} />

        {/* Staff routes */}
        <Route path="staff/dashboard" element={<PrivateRoute><StaffDashboard /></PrivateRoute>} />
        <Route path="sales/record" element={<PrivateRoute><RecordSale /></PrivateRoute>} />
        <Route path="stock/add" element={<PrivateRoute><AddStock /></PrivateRoute>} />

        {/* Shared routes */}
        <Route path="products" element={<PrivateRoute><Products /></PrivateRoute>} />
        <Route path="products/:id" element={<PrivateRoute><ProductDetails /></PrivateRoute>} />
        <Route path="sales/history" element={<PrivateRoute><SalesHistory /></PrivateRoute>} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function RootRedirect() {
  const { user } = useAuth();
  return <Navigate to={user?.role === 'admin' ? '/admin/dashboard' : '/staff/dashboard'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
