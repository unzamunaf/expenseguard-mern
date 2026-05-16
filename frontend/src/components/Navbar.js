import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLink = (to, label) => (
    <Link
      to={to}
      style={{
        padding: '6px 14px',
        borderRadius: 8,
        textDecoration: 'none',
        color: pathname === to ? '#fff' : '#cbd5e1',
        background: pathname === to ? '#3b82f6' : 'transparent',
        fontWeight: pathname === to ? 600 : 400,
        transition: 'all 0.2s',
      }}
    >
      {label}
    </Link>
  );

  return (
    <nav style={{
      background: '#0f172a',
      padding: '12px 24px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
      position: 'sticky', top: 0, zIndex: 100,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 22 }}>💸</span>
        <span style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 18 }}>ExpenseGuard</span>
      </div>

      {user && (
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          {navLink('/dashboard', 'Dashboard')}
          {navLink('/expenses', 'Expenses')}
          {navLink('/analytics', 'Analytics')}
          <button
            onClick={handleLogout}
            style={{
              marginLeft: 16, padding: '6px 14px', borderRadius: 8,
              background: '#ef4444', color: '#fff', border: 'none',
              cursor: 'pointer', fontWeight: 600, fontSize: 14,
            }}
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
