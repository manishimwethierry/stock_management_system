import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="auth-wrapper">
      <div className="text-center text-white">
        <div style={{ fontSize: '6rem', fontWeight: 800, opacity: 0.3 }}>404</div>
        <h2 className="fw-bold mb-2">Page Not Found</h2>
        <p className="mb-4 opacity-75">The page you're looking for doesn't exist.</p>
        <Link to="/" className="btn btn-light px-4">Go Home</Link>
      </div>
    </div>
  );
}
