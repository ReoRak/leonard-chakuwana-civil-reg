import React, { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import NavButtons from './NavButtons';
import Spinner from './Spinner';
import './AdminBookings.css';

const statusColors = {
  PENDING: 'warning',
  CONFIRMED: 'success',
  CANCELLED: 'danger',
  COMPLETED: 'secondary',
};

// Map backend status to frontend value for select
function backendToFrontendStatus(status) {
  switch (status) {
    case 'PENDING': return 'pending';
    case 'CONFIRMED': return 'approved';
    case 'CANCELLED': return 'declined';
    case 'COMPLETED': return 'completed';
    default: return 'pending';
  }
}

// Map frontend value to backend status for PATCH
function frontendToBackendStatus(value) {
  switch (value) {
    case 'pending': return 'PENDING';
    case 'approved': return 'CONFIRMED';
    case 'declined': return 'CANCELLED';
    case 'completed': return 'COMPLETED';
    default: return 'PENDING';
  }
}

const AdminBookings = () => {
  const { token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState({});
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchBookings = async (pageArg) => {
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch(`bookings/?page=${pageArg}`, {}, token);
      const data = await res.json();
      const results = Array.isArray(data) ? data : (Array.isArray(data.results) ? data.results : []);
      setBookings(results);
      setHasNext(data.next ? true : false);
      setHasPrev(data.previous ? true : false);
      setTotalCount(data.count || results.length);
    } catch (err) {
      console.error('Error fetching bookings:', err);
      setError(err.message || 'Failed to load bookings');
      setBookings([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (token) {
      fetchBookings(page);
    }
  }, [token, page]);

  const handleStatusChange = async (id, value) => {
    setUpdating(u => ({ ...u, [id]: true }));
    try {
      const res = await apiFetch(`bookings/${id}/`, {
        method: 'PATCH',
        body: JSON.stringify({ status: frontendToBackendStatus(value) }),
      }, token);
      if (res.ok) fetchBookings();
    } catch {}
    setUpdating(u => ({ ...u, [id]: false }));
  };

  // Filter bookings based on search and status
  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = booking.booking_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         booking.user_detail?.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         booking.office_detail?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || booking.status?.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  // Show spinner overlay if loading bookings or any status is updating
  const isAnyUpdating = loading || Object.values(updating).some(Boolean);

  return (
    <div className="admin-bookings-container">
      <NavButtons />
      
      {/* Header Section */}
      <div className="admin-header">
        <div className="admin-header-content">
          <div className="admin-badge">
            <i className="bi bi-calendar-check"></i>
            <span>Booking Management</span>
          </div>
          <h1 className="admin-title">
            <span className="gradient-text">Manage Bookings</span>
          </h1>
          <p className="admin-subtitle">
            Oversee all appointment bookings and manage their status
          </p>
        </div>
        <div className="admin-stats">
          <div className="stat-item">
            <div className="stat-value">{totalCount}</div>
            <div className="stat-label">Total Bookings</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{bookings.filter(b => b.status === 'PENDING').length}</div>
            <div className="stat-label">Pending</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{bookings.filter(b => b.status === 'CONFIRMED').length}</div>
            <div className="stat-label">Confirmed</div>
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
                placeholder="Search bookings..."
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
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
                <option value="completed">Completed</option>
              </select>
            </div>
        <button 
              className="refresh-btn"
              onClick={() => fetchBookings(page)}
          disabled={loading || Object.values(updating).some(Boolean)}
        >
              <i className="bi bi-arrow-clockwise"></i>
          Refresh
        </button>
          </div>
        </div>
      </div>

      {/* Bookings Grid */}
      <div className="admin-content">
        <div className="container">
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading bookings...</p>
            </div>
          ) : error ? (
            <div className="error-state">
              <i className="bi bi-exclamation-triangle"></i>
              <h4>Error Loading Bookings</h4>
              <p>{error}</p>
              <button className="btn btn-primary" onClick={() => fetchBookings(page)}>
                Try Again
              </button>
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="empty-state">
              <i className="bi bi-calendar-x"></i>
              <h4>No Bookings Found</h4>
              <p>No bookings match your current filters.</p>
            </div>
          ) : (
            <div className="bookings-grid">
              {filteredBookings.map((booking, index) => (
                <div key={booking.id} className="booking-card" style={{ animationDelay: `${index * 0.1}s` }}>
                  <div className="booking-header">
                    <div className="booking-code">
                      <i className="bi bi-hash"></i>
                      {booking.booking_code}
                    </div>
                    <div className="booking-status">
                      <span className={`status-badge ${booking.status?.toLowerCase()}`}>
                        {booking.status?.replace(/_/g, ' ')}
                  </span> 
                    </div>
                </div>
                  
                  <div className="booking-content">
                    <div className="booking-info">
                      <div className="info-item">
                        <i className="bi bi-building"></i>
                        <span>{booking.office_detail?.name || 'N/A'}</span>
                      </div>
                      <div className="info-item">
                        <i className="bi bi-calendar"></i>
                        <span>{booking.timeslot_detail?.date || 'N/A'}</span>
                      </div>
                      <div className="info-item">
                        <i className="bi bi-clock"></i>
                        <span>{booking.timeslot_detail?.start} - {booking.timeslot_detail?.end}</span>
                      </div>
                      <div className="info-item">
                        <i className="bi bi-person"></i>
                        <span title={booking.user_detail?.username || 'N/A'}>
                          {booking.user_detail ? 
                            `${booking.user_detail.first_name || ''} ${booking.user_detail.last_name || ''}`.trim() || booking.user_detail.username || 'N/A' :
                            'N/A'
                          }
                        </span>
                      </div>
                    </div>

                    {booking.documents && booking.documents.length > 0 && (
                      <div className="documents-section">
                        <h6>Documents ({booking.documents.length})</h6>
                        <div className="documents-list">
                          {booking.documents.map(doc => (
                            <div key={doc.id} className="document-item">
                              <span className="document-type">
                                {doc.type?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                              </span>
                              <span className={`document-status ${doc.status?.toLowerCase()}`}>
                                {doc.status?.replace(/_/g, ' ')}
                              </span>
                            </div>
                          ))}
                        </div>
                </div>
                    )}

                    {booking.qr_code_url && (
                      <div className="qr-section">
                        <img 
                          src={booking.qr_code_url} 
                          alt="QR Code" 
                          className="qr-image"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                        <a 
                          href={booking.qr_code_url} 
                          download={`booking-${booking.booking_code}-qr.png`}
                          className="download-btn"
                        >
                          <i className="bi bi-download"></i>
                          Download QR
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="booking-actions">
                    <select
                      className="status-select"
                      value={backendToFrontendStatus(booking.status)}
                      onChange={(e) => handleStatusChange(booking.id, e.target.value)}
                      disabled={updating[booking.id]}
                    >
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="declined">Declined</option>
                    <option value="completed">Completed</option>
                  </select>
                    {updating[booking.id] && (
                      <div className="updating-indicator">
                        <i className="bi bi-arrow-clockwise spin"></i>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {bookings.length > 0 && (
            <div className="pagination-section">
              <div className="pagination-info">
                Showing {filteredBookings.length} of {totalCount} bookings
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

      {/* Loading Overlay */}
      {isAnyUpdating && (
        <div className="loading-overlay">
          <div className="loading-content">
            <Spinner text="Updating booking..." />
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookings;