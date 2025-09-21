import React, { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import NavButtons from './NavButtons';
import Spinner from './Spinner';
import './AdminPayments.css';

const AdminPayments = () => {
  const { token } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [providerFilter, setProviderFilter] = useState('all');

  const fetchPayments = async (pageArg) => {
    setLoading(true);
    setError('');
    try {
      const currentPage = typeof pageArg === 'number' ? pageArg : page;
      const res = await apiFetch(`payments/?page=${currentPage}`, {}, token);
      if (!res.ok) throw new Error('Failed to fetch payments');
      const data = await res.json();
      const results = Array.isArray(data) ? data : (Array.isArray(data.results) ? data.results : []);
      setPayments(results);
      setHasNext(Boolean(data.next));
      setHasPrev(Boolean(data.previous));
      setTotalCount(Number.isFinite(data.count) ? data.count : results.length);
    } catch (e) {
      setError('Could not load payments.');
    }
    setLoading(false);
  };

  useEffect(() => { fetchPayments(1); setPage(1); }, [token]);

  // Auto-refresh every 30s
  useEffect(() => {
    const interval = setInterval(() => {
      fetchPayments();
    }, 30000);
    return () => clearInterval(interval);
    // eslint-disable-next-line
  }, [token]);

  // Filter payments based on search, status, and provider
  const filteredPayments = payments.filter(payment => {
    const matchesSearch = payment.reference?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.user?.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.booking?.booking_code?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || payment.status?.toLowerCase() === statusFilter.toLowerCase();
    const matchesProvider = providerFilter === 'all' || payment.provider?.toLowerCase() === providerFilter.toLowerCase();
    return matchesSearch && matchesStatus && matchesProvider;
  });

  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'PENDING': return 'warning';
      case 'COMPLETED': return 'success';
      case 'FAILED': return 'danger';
      case 'CANCELLED': return 'secondary';
      default: return 'secondary';
    }
  };

  const getStatusLabel = (status) => {
    return status?.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()) || 'Unknown';
  };

  const getProviderIcon = (provider) => {
    switch (provider?.toLowerCase()) {
      case 'account': return 'bi-credit-card';
      case 'paypal': return 'bi-paypal';
      case 'stripe': return 'bi-stripe';
      case 'bank': return 'bi-bank';
      default: return 'bi-credit-card';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="admin-payments-container">
      <NavButtons />
      
      {/* Header Section */}
      <div className="admin-header">
        <div className="admin-header-content">
          <div className="admin-badge">
            <i className="bi bi-credit-card"></i>
            <span>Payment Management</span>
          </div>
          <h1 className="admin-title">
            <span className="gradient-text">Manage Payments</span>
          </h1>
          <p className="admin-subtitle">
            Monitor transactions, payment processing, and financial records
          </p>
        </div>
        <div className="admin-stats">
          <div className="stat-item">
            <div className="stat-value">{totalCount}</div>
            <div className="stat-label">Total Payments</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{formatCurrency(payments.reduce((sum, p) => sum + (p.amount || 0), 0))}</div>
            <div className="stat-label">Total Revenue</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{payments.filter(p => p.status === 'COMPLETED').length}</div>
            <div className="stat-label">Completed</div>
          </div>
        </div>
      </div>

      {/* Controls Section */}
      <div className="admin-controls">
        <div className="container">
          <div className="controls-row">
            <div className="search-box">
              <i className="bi bi-search"></i>
              <input
                type="text"
                placeholder="Search payments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
            <div className="filter-group">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div className="filter-group">
              <select
                value={providerFilter}
                onChange={(e) => setProviderFilter(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Providers</option>
                <option value="account">Account</option>
                <option value="paypal">PayPal</option>
                <option value="stripe">Stripe</option>
                <option value="bank">Bank</option>
              </select>
            </div>
            <button 
              className="refresh-btn"
              onClick={() => fetchPayments(page)}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise"></i>
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="admin-content">
        <div className="container">
          {loading ? (
            <Spinner text="Loading payments..." />
          ) : error ? (
            <div className="error-state">
              <i className="bi bi-exclamation-triangle"></i>
              <h4>Error Loading Payments</h4>
              <p>{error}</p>
              <button className="btn btn-primary" onClick={() => fetchPayments(page)}>
                Try Again
              </button>
            </div>
          ) : filteredPayments.length === 0 ? (
            <div className="empty-state">
              <i className="bi bi-credit-card"></i>
              <h4>No Payments Found</h4>
              <p>No payments match your current filters.</p>
            </div>
          ) : (
            <div className="payments-grid">
              {filteredPayments.map((payment, index) => (
                <div key={payment.id} className="payment-card" style={{ animationDelay: `${index * 0.1}s` }}>
                  <div className="payment-header">
                    <div className="payment-icon">
                      <i className={`bi ${getProviderIcon(payment.provider)}`}></i>
                    </div>
                    <div className="payment-status">
                      <span className={`status-badge ${getStatusColor(payment.status)}`}>
                        {getStatusLabel(payment.status)}
                      </span>
                    </div>
                  </div>

                  <div className="payment-content">
                    <div className="payment-amount">
                      <span className="amount-value">{formatCurrency(payment.amount)}</span>
                      <span className="amount-label">Payment Amount</span>
                    </div>
                    
                    <div className="payment-details">
                      <div className="detail-item">
                        <i className="bi bi-hash"></i>
                        <span>Reference: {payment.reference || 'N/A'}</span>
                      </div>
                      <div className="detail-item">
                        <i className="bi bi-person"></i>
                        <span>User: {payment.user?.username || 'N/A'}</span>
                      </div>
                      <div className="detail-item">
                        <i className="bi bi-calendar-check"></i>
                        <span>Booking: {payment.booking?.booking_code || 'N/A'}</span>
                      </div>
                      <div className="detail-item">
                        <i className="bi bi-credit-card"></i>
                        <span>Provider: {payment.provider || 'N/A'}</span>
                      </div>
                      <div className="detail-item">
                        <i className="bi bi-calendar"></i>
                        <span>Created: {formatDate(payment.created_at)}</span>
                      </div>
                      {payment.updated_at && payment.updated_at !== payment.created_at && (
                        <div className="detail-item">
                          <i className="bi bi-clock"></i>
                          <span>Updated: {formatDate(payment.updated_at)}</span>
                        </div>
                      )}
                    </div>

                    {payment.meta && Object.keys(payment.meta).length > 0 && (
                      <div className="payment-meta">
                        <h6>Additional Information</h6>
                        <div className="meta-content">
                          {Object.entries(payment.meta).map(([key, value]) => (
                            <div key={key} className="meta-item">
                              <span className="meta-key">{key.replace(/_/g, ' ').toUpperCase()}:</span>
                              <span className="meta-value">{String(value)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {payments.length > 0 && (
            <div className="pagination-section">
              <div className="pagination-info">
                Showing {filteredPayments.length} of {totalCount} payments
              </div>
              <div className="pagination-controls">
                <button 
                  className="pagination-btn" 
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={!hasPrev || loading}
                >
                  <i className="bi bi-chevron-left"></i> Previous
                </button>
                <span className="page-info">Page {page}</span>
                <button 
                  className="pagination-btn" 
                  onClick={() => setPage(p => p + 1)}
                  disabled={!hasNext || loading}
                >
                  Next <i className="bi bi-chevron-right"></i>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPayments;
