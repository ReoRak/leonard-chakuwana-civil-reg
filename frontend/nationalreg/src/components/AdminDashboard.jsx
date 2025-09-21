import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import fetchInstance from '../utils/fetchInstance';
import { toast } from 'react-toastify';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import NavButtons from './NavButtons';
import Spinner from './Spinner';
import './AdminDashboard.css';

const AdminDashboard = ({ user }) => {
  const { token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [payments, setPayments] = useState([]);
  const [offices, setOffices] = useState([]);
  const [statusUpdating, setStatusUpdating] = useState({});

  // Update booking status
  const handleStatusChange = async (bookingId, newStatus) => {
    setStatusUpdating(prev => ({ ...prev, [bookingId]: true }));
    try {
      const res = await fetchInstance.patch(`bookings/${bookingId}/`, { status: newStatus }, {}, token);
      // Response is already checked for ok status in fetchInstance
      const data = await res.json();
      console.log('Status update response:', data);
      toast.success('Status updated');
      fetchBookings();
    } catch (err) {
      console.error('Error updating booking status:', err);
      toast.error(err.message || 'Failed to update status');
    }
    setStatusUpdating(prev => ({ ...prev, [bookingId]: false }));
  };

  // Approve booking
  const handleApprove = (bookingId) => handleStatusChange(bookingId, 'approved');
  // Decline booking
  const handleDecline = (bookingId) => handleStatusChange(bookingId, 'declined');

  const fetchBookings = () => {
    setLoading(true);
    fetchInstance.get('bookings/', {}, token)
      .then(res => res.json())
      .then(data => {
        const results = Array.isArray(data) ? data : (Array.isArray(data.results) ? data.results : []);
        setBookings(results);
      })
      .catch((err) => {
        console.error('Error fetching bookings:', err);
        toast.error(err.message || 'Failed to load bookings');
        setBookings([]);
      })
      .finally(() => setLoading(false));
  };

  const fetchUsers = () => {
    fetchInstance.get('accounts/users/', {}, token)
      .then(res => res.json())
      .then(data => {
        const results = Array.isArray(data) ? data : (Array.isArray(data.results) ? data.results : []);
        setUsers(results);
      })
      .catch((err) => {
        console.error('Error fetching users:', err);
        setUsers([]);
      });
  };

  const fetchPayments = () => {
    fetchInstance.get('payments/', {}, token)
      .then(res => res.json())
      .then(data => {
        const results = Array.isArray(data) ? data : (Array.isArray(data.results) ? data.results : []);
        setPayments(results);
      })
      .catch((err) => {
        console.error('Error fetching payments:', err);
        setPayments([]);
      });
  };

  const fetchOffices = () => {
    fetchInstance.get('offices/', {}, token)
      .then(res => res.json())
      .then(data => {
        const results = Array.isArray(data) ? data : (Array.isArray(data.results) ? data.results : []);
        setOffices(results);
      })
      .catch((err) => {
        console.error('Error fetching offices:', err);
        setOffices([]);
      });
  };

  useEffect(() => {
    if (token) {
      // Add a small delay to prevent rate limiting
      const timer = setTimeout(() => {
    fetchBookings();
    fetchUsers();
    fetchPayments();
    fetchOffices();
      }, 100);
      
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line
  }, [token]);

  // Animated stats: show new stats
  const stats = [
    { name: 'Total Users', value: users.length },
    { name: 'Total Bookings', value: bookings.length },
    { name: 'Total Payments', value: payments.length },
    { name: 'Total Offices', value: offices.length },
  ];

  // Chart: Bookings per month (show month names)
  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];
  const bookingsByMonth = (Array.isArray(bookings) ? bookings : []).reduce((acc, b) => {
    const dateStr = b.timeslot_detail?.date;
    if (!dateStr) return acc;
    const [year, month] = dateStr.split('-');
    if (!year || !month || isNaN(parseInt(month, 10))) return acc;
    const label = monthNames[parseInt(month, 10) - 1] + ' ' + year;
    acc[label] = (acc[label] || 0) + 1;
    return acc;
  }, {});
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
  // Debug logs removed for cleaner console

  if (loading || loadingUsers) {
    return (
      <div className="admin-dashboard">
        <NavButtons />
        <Spinner text="Loading dashboard data..." />
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <NavButtons />
      
      {/* Header Section */}
      <div className="dashboard-header">
        <div className="welcome-section">
          <div className="welcome-card">
            <div className="welcome-icon">
              <i className="bi bi-person-check-fill"></i>
            </div>
            <div className="welcome-content">
              <h1>Welcome back, <span className="username">{user?.username}</span></h1>
              <p className="role-badge">Administrator</p>
            </div>
          </div>
          <a href="/admin" className="admin-panel-btn">
            <i className="bi bi-gear-fill"></i>
            Admin Panel
          </a>
      </div>
      </div>

      {/* Modern Stats Grid */}
      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div key={stat.name} className="stat-card" style={{animationDelay: `${index * 0.1}s`}}>
            <div className="stat-icon">
              <i className={`bi ${stat.name === 'Total Users' ? 'bi-people-fill' : 
                            stat.name === 'Total Bookings' ? 'bi-calendar-check-fill' :
                            stat.name === 'Total Payments' ? 'bi-credit-card-fill' : 'bi-building-fill'}`}></i>
            </div>
            <div className="stat-content">
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.name}</div>
            </div>
            <div className="stat-trend">
              <i className="bi bi-arrow-up"></i>
            </div>
          </div>
        ))}
      </div>

      {/* Modern Chart Section */}
      <div className="chart-section">
        <div className="chart-header">
          <div className="chart-title">
            <i className="bi bi-bar-chart-fill"></i>
            <h3>Bookings Analytics</h3>
          </div>
          <div className="chart-actions">
            <button className="btn-icon">
              <i className="bi bi-download"></i>
            </button>
            <button className="btn-icon">
              <i className="bi bi-three-dots"></i>
            </button>
          </div>
        </div>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{top:20,right:30,left:20,bottom:5}}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{fontSize: 12}} />
              <YAxis allowDecimals={false} tick={{fontSize: 12}} />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                }}
              />
              <Bar dataKey="count" fill="url(#colorGradient)" radius={[8,8,0,0]} barSize={30} />
              <defs>
                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#667eea" />
                  <stop offset="100%" stopColor="#764ba2" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Modern QR Codes Section */}
      <div className="qr-section">
        <div className="section-header">
          <div className="section-title">
            <i className="bi bi-qr-code-scan"></i>
            <h3>Recent Bookings</h3>
          </div>
          <div className="section-actions">
            <span className="badge-count">{bookings.length}</span>
          </div>
        </div>
        {bookings.length === 0 ? (
          <div className="empty-state">
            <i className="bi bi-calendar-x"></i>
            <h4>No bookings yet</h4>
            <p>Bookings will appear here once users start making appointments.</p>
          </div>
        ) : (
          <div className="qr-grid">
            {bookings.slice(0, 6).map((b, index) => (
              <div key={b.id} className="qr-card" style={{animationDelay: `${index * 0.1}s`}}>
                <div className="qr-header">
                  <div className="booking-code">{b.booking_code}</div>
                  <div className="booking-status">
                    <span className={`status-badge ${b.status}`}>{b.status}</span>
                  </div>
                </div>
                <div className="qr-content">
                  <div className="qr-info">
                    <div className="office-name">
                      <i className="bi bi-building"></i>
                      {b.office_detail?.name}
                    </div>
                    <div className="booking-date">
                      <i className="bi bi-calendar"></i>
                      {b.timeslot_detail?.date}
                    </div>
                  </div>
                  {b.qr_code_url && (
                    <div className="qr-image">
                      <img src={b.qr_code_url} alt="QR Code" onError={e => {e.target.style.display='none';}} />
                    </div>
                  )}
                </div>
                <div className="qr-actions">
                  <button className="action-btn approve" onClick={() => handleApprove(b.id)} disabled={statusUpdating[b.id]}>
                    <i className="bi bi-check"></i>
                  </button>
                  <button className="action-btn decline" onClick={() => handleDecline(b.id)} disabled={statusUpdating[b.id]}>
                    <i className="bi bi-x"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
