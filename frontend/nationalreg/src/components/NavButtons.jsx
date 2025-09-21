import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const NavButtons = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const role = user?.role?.toLowerCase() || 'user';

  const isActive = (path) => {
    if (!path) return false;
    const current = location.pathname || '';
    // Treat admin section paths as grouped
    if (path.startsWith('/admin')) return current.startsWith(path) || current === '/admin';
    return current === path;
  };

  const baseBtnStyle = {
    borderRadius: '999px',
    padding: '0.4rem 0.9rem',
    border: '1px solid #e5e7eb',
    background: '#ffffff',
    color: '#111827',
    boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
    transition: 'all 160ms ease',
  };

  const activeBtnStyle = {
    background: 'linear-gradient(135deg, #6366f1 0%, #38bdf8 100%)',
    color: '#ffffff',
    border: '1px solid rgba(99,102,241,0.5)'
  };

  return (
    <div style={{display:'flex',gap:'0.6rem',flexWrap:'wrap',marginBottom:'1.5rem',justifyContent:'center'}}>
      <button
        className="btn btn-sm"
        style={{...baseBtnStyle, ...(isActive('/') ? activeBtnStyle : null)}}
        onClick={() => navigate('/')}
        title="Home"
      >
        <i className="bi bi-house-door me-1"></i> Home
      </button>
      {user && (
        <button
          className="btn btn-sm"
          style={{...baseBtnStyle, ...(isActive(role === 'admin' ? '/admin/dashboard' : '/dashboard') ? activeBtnStyle : null)}}
          onClick={() => navigate(role === 'admin' ? '/admin/dashboard' : '/dashboard')}
          title="Dashboard"
        >
          <i className="bi bi-speedometer2 me-1"></i> Dashboard
        </button>
      )}
      {role === 'admin' && <>
        <button
          className="btn btn-sm"
          style={{...baseBtnStyle, ...(isActive('/admin') ? activeBtnStyle : null)}}
          onClick={() => navigate('/admin')}
          title="Admin Panel"
        >
          <i className="bi bi-shield-lock me-1"></i> Admin Panel
        </button>
        <button
          className="btn btn-sm"
          style={{...baseBtnStyle, ...(isActive('/admin/bookings') ? activeBtnStyle : null)}}
          onClick={() => navigate('/admin/bookings')}
          title="Bookings"
        >
          <i className="bi bi-calendar-check me-1"></i> Bookings
        </button>
        <button
          className="btn btn-sm"
          style={{...baseBtnStyle, ...(isActive('/admin/offices') ? activeBtnStyle : null)}}
          onClick={() => navigate('/admin/offices')}
          title="Offices"
        >
          <i className="bi bi-building me-1"></i> Offices
        </button>
        <button
          className="btn btn-sm"
          style={{...baseBtnStyle, ...(isActive('/admin/users') ? activeBtnStyle : null)}}
          onClick={() => navigate('/admin/users')}
          title="Users"
        >
          <i className="bi bi-people me-1"></i> Users
        </button>
        <button
          className="btn btn-sm"
          style={{...baseBtnStyle, ...(isActive('/admin/documents') ? activeBtnStyle : null)}}
          onClick={() => navigate('/admin/documents')}
          title="Documents"
        >
          <i className="bi bi-file-earmark-text me-1"></i> Documents
        </button>
        <button
          className="btn btn-sm"
          style={{...baseBtnStyle, ...(isActive('/admin/payments') ? activeBtnStyle : null)}}
          onClick={() => navigate('/admin/payments')}
          title="Payments"
        >
          <i className="bi bi-credit-card me-1"></i> Payments
        </button>
        <button
          className="btn btn-sm"
          style={{...baseBtnStyle, ...(isActive('/admin/timeslots') ? activeBtnStyle : null)}}
          onClick={() => navigate('/admin/timeslots')}
          title="Timeslots"
        >
          <i className="bi bi-clock me-1"></i> Timeslots
        </button>
      </>}
      {role !== 'admin' && user && <>
        <button
          className="btn btn-sm"
          style={{...baseBtnStyle, ...(isActive('/dashboard') ? activeBtnStyle : null)}}
          onClick={() => navigate('/dashboard')}
          title="My Bookings"
        >
          <i className="bi bi-journal-text me-1"></i> My Bookings
        </button>
      </>}
      
    </div>
  );
};

export default NavButtons;
