import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { apiFetch } from '../utils/api';
import BookingForm from './BookingForm';
import PaymentForm from './PaymentForm';
import AccountInfo from './AccountInfo';
import { toast } from 'react-toastify';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import NavButtons from './NavButtons';
import Spinner from './Spinner';
import './UserDashboard.css';

const UserDashboard = ({ user }) => {
  const { token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [bookingsError, setBookingsError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [skeletonRows] = useState([1,2,3,4,5]);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  const fetchBookings = () => {
    setLoading(true);
  apiFetch(`bookings/?page=${page}`, {}, token)
    .then(res => res.json())
    .then(data => {
      const results = Array.isArray(data) ? data : (Array.isArray(data.results) ? data.results : []);
      if (results) {
        setBookings(results);
        setBookingsError(null);
        setHasNext(Boolean(data.next));
        setHasPrev(Boolean(data.previous));
        setTotalCount(Number.isFinite(data.count) ? data.count : results.length);
      } else {
        setBookings([]);
        setBookingsError(data.detail || 'Failed to load bookings.');
      }
    })
    .catch(() => {
      setBookings([]);
      setBookingsError('Failed to load bookings.');
      toast.error('Failed to load bookings');
    })
    .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (token) {
      fetchBookings();
      // Auto-refresh to reflect admin status changes
      const interval = setInterval(() => {
        fetchBookings();
      }, 30000);
      return () => clearInterval(interval);
    }
    // eslint-disable-next-line
  }, [token, page]);

  // Animated stats: count bookings by status
  const bookingStats = Array.isArray(bookings) ? [
    { name: 'Total', value: bookings.length },
    { name: 'Pending', value: bookings.filter(b => b.status === 'pending').length },
    { name: 'Completed', value: bookings.filter(b => b.status === 'completed').length },
    { name: 'Cancelled', value: bookings.filter(b => b.status === 'cancelled').length },
  ] : [];

  // Chart: Bookings per month (show month names)
  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];
  const bookingsByMonth = Array.isArray(bookings) ? bookings.reduce((acc, b) => {
    const dateStr = b.timeslot?.date;
    if (!dateStr) return acc;
    const [year, month] = dateStr.split('-');
    if (!year || !month || isNaN(parseInt(month, 10))) return acc;
    const label = monthNames[parseInt(month, 10) - 1] + ' ' + year;
    acc[label] = (acc[label] || 0) + 1;
    return acc;
  }, {}) : {};
  // Sort by year and month
  const chartData = Object.entries(bookingsByMonth)
    .map(([month, count]) => ({ month, count }))
    .sort((a, b) => {
      const [ma, ya] = a.month.split(' ');
      const [mb, yb] = b.month.split(' ');
      const mi = monthNames.indexOf(ma);
      const mj = monthNames.indexOf(mb);
      if (ya !== yb) return parseInt(ya) - parseInt(yb);
      return mi - mj;
    });

  return (
    <div className="user-dashboard">
      <NavButtons />
      
      {/* Header Section */}
      <div className="dashboard-header">
        <div className="welcome-section">
          <div className="welcome-icon">
            <i className="bi bi-person-circle-fill"></i>
          </div>
          <div>
            <h1 className="welcome-title">Welcome back, {user?.username}!</h1>
            <p className="welcome-subtitle">Manage your appointments and account</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <div className="action-card" onClick={() => document.getElementById('booking-form')?.scrollIntoView({ behavior: 'smooth' })}>
          <div className="action-icon">
            <i className="bi bi-calendar-plus"></i>
          </div>
          <h3 className="action-title">Book Appointment</h3>
          <p className="action-description">Schedule a new appointment</p>
        </div>
        <div className="action-card" onClick={() => document.getElementById('account-info')?.scrollIntoView({ behavior: 'smooth' })}>
          <div className="action-icon">
            <i className="bi bi-person-gear"></i>
          </div>
          <h3 className="action-title">Account Settings</h3>
          <p className="action-description">Update your profile</p>
        </div>
        <div className="action-card" onClick={() => document.getElementById('my-bookings')?.scrollIntoView({ behavior: 'smooth' })}>
          <div className="action-icon">
            <i className="bi bi-calendar-check"></i>
          </div>
          <h3 className="action-title">My Bookings</h3>
          <p className="action-description">View your appointments</p>
        </div>
      </div>

      {/* Stats Section */}
      <div className="stats-section">
        {bookingStats.map((stat, index) => (
          <div key={stat.name} className="stat-card" style={{animationDelay: `${index * 0.1}s`}}>
            <div className="stat-icon">
              <i className={`bi ${stat.name === 'Total' ? 'bi-calendar-check-fill' : 
                            stat.name === 'Pending' ? 'bi-clock-fill' :
                            stat.name === 'Completed' ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}`}></i>
            </div>
            <div className="stat-content">
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.name} Bookings</div>
            </div>
          </div>
        ))}
      </div>

      {/* Bookings Chart (admin only) */}
      {user?.role?.toLowerCase() === 'admin' && (
        <div style={{background:'#fff',borderRadius:'1rem',boxShadow:'0 2px 8px rgba(0,0,0,0.08)',padding:'2rem',marginBottom:'2rem',width:'100%',maxWidth:'600px'}}>
          <h5 style={{fontWeight:600,marginBottom:'1rem',textAlign:'center'}}><i className="bi bi-bar-chart"></i> Bookings per Month</h5>
          <div style={{width:'100%',height:220}}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{top:10,right:20,left:0,bottom:0}}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Account Info */}
      <div id="account-info" style={{width:'100%',maxWidth:'600px',marginBottom:'2rem'}}>
        <AccountInfo />
      </div>

      {/* Booking Form */}
      <div id="booking-form" style={{width:'100%',maxWidth:'600px',marginBottom:'2rem'}}>
        <BookingForm onBookingCreated={() => { fetchBookings(); toast.success('Booking created!'); }} />
      </div>

      {/* My Bookings Section */}
      <div id="my-bookings" className="bookings-section">
        <div className="section-header">
          <div className="section-title">
            <i className="bi bi-calendar-check-fill"></i>
            <h3>My Bookings</h3>
          </div>
          <button className="refresh-btn" onClick={fetchBookings}>
            <i className="bi bi-arrow-clockwise"></i>
            Refresh
          </button>
        </div>
        {loading ? (
          <div className="bookings-grid">
            <Spinner text="Loading your bookings..." />
          </div>
        ) : bookingsError ? (
          <div className="empty-state">
            <i className="bi bi-exclamation-triangle"></i>
            <h4>Error Loading Bookings</h4>
            <p>{bookingsError}</p>
          </div>
        ) : Array.isArray(bookings) && bookings.length === 0 ? (
          <div className="empty-state">
            <i className="bi bi-calendar-x"></i>
            <h4>No bookings yet</h4>
            <p>You haven't made any appointments yet. Click "Book Appointment" to get started!</p>
          </div>
        ) : (
          <div className="bookings-grid">
            {Array.isArray(bookings) && bookings.map((b, index) => (
              <div key={b.id} className="booking-card" style={{animationDelay: `${index * 0.1}s`}}>
                <div className="booking-header">
                  <div className="booking-code">{b.booking_code}</div>
                  <div className="booking-status">
                    <span className={`status-badge ${b.status}`}>{b.status}</span>
                  </div>
                </div>
                <div className="booking-content">
                  <div className="booking-info">
                    <div className="office-name">
                      <i className="bi bi-building"></i>
                      <div>
                        <strong>{b.office?.name}</strong>
                        {b.office?.address && (
                          <div className="office-address">{b.office.address}</div>
                        )}
                        {b.office?.cell && (
                          <div className="office-cell">
                            <i className="bi bi-telephone me-1"></i>
                            {b.office.cell}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="booking-schedule">
                      <div className="booking-date">
                        <i className="bi bi-calendar"></i>
                        <span>Appointment Date: {b.timeslot?.date}</span>
                      </div>
                      <div className="booking-time">
                        <i className="bi bi-clock"></i>
                        <span>Time: {b.timeslot?.start} - {b.timeslot?.end}</span>
                      </div>
                      <div className="booking-created">
                        <i className="bi bi-calendar-plus"></i>
                        <span>Booked: {new Date(b.created_at).toLocaleDateString('en-US', { 
                          year: 'numeric', 
                          month: 'short', 
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}</span>
                      </div>
                    </div>
                    {b.qr_code_url && (
                      <div className="qr-code">
                        <img src={b.qr_code_url} alt="QR Code" style={{width:'60px',height:'60px',borderRadius:'8px',border:'1px solid #e2e8f0'}} onError={e => {e.target.style.display='none';}} />
                      </div>
                    )}
                  </div>
                  {Array.isArray(b.documents) && b.documents.length > 0 && (
                    <div className="documents-section">
                      <h6>Documents:</h6>
                      <div className="documents-list">
                        {b.documents.map(d => {
                          const typeLabel = String(d.type || '').replace(/_/g,' ').replace(/\b\w/g, l => l.toUpperCase());
                          const st = String(d.status || 'SUBMITTED').toUpperCase();
                          const color = st === 'READY_FOR_COLLECTION' ? '#16a34a' : st === 'IN_PROCESS' ? '#f59e0b' : st === 'COLLECTED' ? '#0ea5e9' : '#6b7280';
                          const bg = st === 'READY_FOR_COLLECTION' ? '#dcfce7' : st === 'IN_PROCESS' ? '#fef3c7' : st === 'COLLECTED' ? '#e0f2fe' : '#f3f4f6';
                          return (
                            <span key={d.id || d.type} className="document-badge" style={{background:bg,color:color}}>
                              {typeLabel}: {st.replace(/_/g,' ').toLowerCase()}
                            </span>
                          );
                        })}
                      </div>
                        </div>
                      )}
                </div>
                <div className="booking-actions">
                  {['approved', 'pending', 'PENDING', 'CONFIRMED'].includes(b.status) && (
                    <div className="payment-section">
                        <PaymentForm bookingId={b.id} onPaymentCreated={() => {}} />
          </div>
        )}
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="pagination-section">
          <div className="pagination-info">Total: {totalCount} bookings</div>
          <div className="pagination-controls">
            <button className="pagination-btn" disabled={!hasPrev || loading} onClick={() => setPage(p => Math.max(1, p - 1))}>
              <i className="bi bi-chevron-left"></i> Previous
            </button>
            <span className="page-info">Page {page}</span>
            <button className="pagination-btn" disabled={!hasNext || loading} onClick={() => setPage(p => p + 1)}>
              Next <i className="bi bi-chevron-right"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
