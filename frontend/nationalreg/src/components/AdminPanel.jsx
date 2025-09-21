import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import fetchInstance from '../utils/fetchInstance';
import NavButtons from './NavButtons';
import Spinner from './Spinner';
import './AdminPanel.css';

const AdminPanel = () => {
  const { token } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalBookings: 0,
    todayBookings: 0,
    totalOffices: 0,
    totalDocuments: 0,
    totalRevenue: 0,
    availableSlots: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch actual stats from the system
  useEffect(() => {
    const fetchStats = async () => {
      if (!token) return;
      
      setLoading(true);
      try {
        const [usersRes, bookingsRes, officesRes, documentsRes, paymentsRes, timeslotsRes] = await Promise.all([
          fetchInstance.get('users/', {}, token),
          fetchInstance.get('bookings/', {}, token),
          fetchInstance.get('offices/', {}, token),
          fetchInstance.get('documents/', {}, token),
          fetchInstance.get('payments/', {}, token),
          fetchInstance.get('timeslots/', {}, token)
        ]);

        const [usersData, bookingsData, officesData, documentsData, paymentsData, timeslotsData] = await Promise.all([
          usersRes.json(),
          bookingsRes.json(),
          officesRes.json(),
          documentsRes.json(),
          paymentsRes.json(),
          timeslotsRes.json()
        ]);

        // Calculate today's bookings
        const today = new Date().toISOString().split('T')[0];
        const todayBookings = Array.isArray(bookingsData.results) 
          ? bookingsData.results.filter(booking => booking.created_at?.startsWith(today)).length
          : 0;

        // Calculate total revenue
        const totalRevenue = Array.isArray(paymentsData.results)
          ? paymentsData.results.reduce((sum, payment) => sum + (parseFloat(payment.amount) || 0), 0)
          : 0;

        // Calculate available slots
        const availableSlots = Array.isArray(timeslotsData.results)
          ? timeslotsData.results.reduce((sum, slot) => sum + (parseInt(slot.remaining) || 0), 0)
          : 0;

        setStats({
          totalUsers: usersData.count || (Array.isArray(usersData) ? usersData.length : 0),
          activeUsers: usersData.count || (Array.isArray(usersData) ? usersData.length : 0), // Assuming all users are active for now
          totalBookings: bookingsData.count || (Array.isArray(bookingsData) ? bookingsData.length : 0),
          todayBookings,
          totalOffices: officesData.count || (Array.isArray(officesData) ? officesData.length : 0),
          totalDocuments: documentsData.count || (Array.isArray(documentsData) ? documentsData.length : 0),
          totalRevenue,
          availableSlots
        });
      } catch (err) {
        console.error('Error fetching stats:', err);
        setError('Failed to load statistics');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [token]);

  const adminCards = [
    {
      id: 1,
      title: 'Dashboard & Analytics',
      description: 'View comprehensive analytics, charts, and system overview',
      icon: 'bi-bar-chart-fill',
      link: '/admin/dashboard',
      color: 'gradient-1',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
      stats: '1,234',
      statLabel: 'Total Users'
    },
    {
      id: 2,
      title: 'User Management',
      description: 'Manage user accounts, roles, and permissions',
      icon: 'bi-people-fill',
      link: '/admin/users',
      color: 'gradient-2',
      image: 'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&w=800&q=80',
      stats: '567',
      statLabel: 'Active Users'
    },
    {
      id: 3,
      title: 'Booking Management',
      description: 'Oversee all appointments and booking requests',
      icon: 'bi-calendar-check-fill',
      link: '/admin/bookings',
      color: 'gradient-3',
      image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80',
      stats: '89',
      statLabel: 'Today\'s Bookings'
    },
    {
      id: 4,
      title: 'Office Management',
      description: 'Configure offices, timeslots, and locations',
      icon: 'bi-building-fill',
      link: '/admin/offices',
      color: 'gradient-4',
      image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
      stats: '12',
      statLabel: 'Registry Offices'
    },
    {
      id: 5,
      title: 'Document Management',
      description: 'Handle document requests and certificates',
      icon: 'bi-file-earmark-text-fill',
      link: '/admin/documents',
      color: 'gradient-5',
      image: 'https://images.unsplash.com/photo-1516387938699-a93567ec168e?auto=format&fit=crop&w=800&q=80',
      stats: '2,456',
      statLabel: 'Documents Processed'
    },
    {
      id: 6,
      title: 'Payment Management',
      description: 'Monitor transactions and payment processing',
      icon: 'bi-credit-card-fill',
      link: '/admin/payments',
      color: 'gradient-6',
      image: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=800&q=80',
      stats: '$45,678',
      statLabel: 'Total Revenue'
    },
    {
      id: 7,
      title: 'Timeslot Management',
      description: 'Create and manage appointment timeslots',
      icon: 'bi-clock-fill',
      link: '/admin/timeslots',
      color: 'gradient-7',
      image: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?auto=format&fit=crop&w=800&q=80',
      stats: '156',
      statLabel: 'Available Slots'
    }
  ];

  const quickStats = [
    { label: 'System Status', value: 'Online', status: 'success' },
    { label: 'Last Backup', value: 'Never', status: 'info' },
    { label: 'Active Sessions', value: '0', status: 'warning' },
    { label: 'Server Load', value: '0%', status: 'success' }
  ];

  return (
    <div className="admin-panel-container">
      <NavButtons />
      
      {/* Hero Section */}
      <div className="admin-hero">
        <div className="hero-content">
          <div className="hero-badge">
            <i className="bi bi-shield-check"></i>
            <span>Administrator Access</span>
          </div>
          <h1 className="hero-title">
            <span className="gradient-text">Admin Control Panel</span>
          </h1>
          <p className="hero-subtitle">
            Manage all aspects of the Civil Registry system with powerful administrative tools and real-time insights
          </p>
          <div className="hero-actions">
            <div className="quick-stats">
              {quickStats.map((stat, index) => (
                <div key={index} className="quick-stat-item">
                  <span className="stat-label">{stat.label}</span>
                  <span className={`stat-value status-${stat.status}`}>{stat.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="floating-elements">
            <div className="floating-element element-1">
              <i className="bi bi-gear-fill"></i>
            </div>
            <div className="floating-element element-2">
              <i className="bi bi-shield-lock"></i>
            </div>
            <div className="floating-element element-3">
              <i className="bi bi-graph-up"></i>
            </div>
            <div className="floating-element element-4">
              <i className="bi bi-database"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="admin-main-content">
        <div className="content-header">
          <h2 className="section-title">
            <i className="bi bi-grid-3x3-gap"></i>
            Management Modules
          </h2>
          <p className="section-subtitle">
            Access all administrative functions through our organized module system
          </p>
        </div>

        {/* Admin Cards Grid */}
        <div className="admin-cards-grid">
          {adminCards.map((card, index) => (
            <Link 
              key={card.id} 
              to={card.link} 
              className={`admin-card ${card.color}`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="card-header">
                <div className="card-icon">
                  <i className={`bi ${card.icon}`}></i>
                </div>
                <div className="card-stats">
                  <span className="stat-number">{card.stats}</span>
                  <span className="stat-text">{card.statLabel}</span>
                </div>
              </div>
              
              <div className="card-image">
                <img src={card.image} alt={card.title} />
                <div className="image-overlay"></div>
              </div>
              
              <div className="card-content">
                <h3 className="card-title">{card.title}</h3>
                <p className="card-description">{card.description}</p>
                
                <div className="card-features">
                  <span className="feature-tag">
                    <i className="bi bi-check-circle"></i>
                    Full Access
                  </span>
                  <span className="feature-tag">
                    <i className="bi bi-lightning"></i>
                    Real-time
                  </span>
                </div>
              </div>
              
              <div className="card-footer">
                <span className="card-cta">
                  Access Module
                  <i className="bi bi-arrow-right"></i>
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* System Overview */}
        <div className="system-overview">
          <div className="overview-header">
            <h3 className="overview-title">
              <i className="bi bi-activity"></i>
              System Overview
            </h3>
            <div className="overview-actions">
              <button className="refresh-btn">
                <i className="bi bi-arrow-clockwise"></i>
                Refresh Data
              </button>
            </div>
          </div>
          
          <div className="overview-grid">
            <div className="overview-card">
              <div className="overview-icon">
                <i className="bi bi-people"></i>
              </div>
              <div className="overview-content">
                <h4>User Activity</h4>
                <p>0 active users online</p>
                <div className="progress-bar">
                  <div className="progress-fill" style={{width: '0%'}}></div>
                </div>
              </div>
            </div>
            
            <div className="overview-card">
              <div className="overview-icon">
                <i className="bi bi-calendar-check"></i>
              </div>
              <div className="overview-content">
                <h4>Bookings Today</h4>
                <p>0 appointments scheduled</p>
                <div className="progress-bar">
                  <div className="progress-fill" style={{width: '0%'}}></div>
                </div>
              </div>
            </div>
            
            <div className="overview-card">
              <div className="overview-icon">
                <i className="bi bi-file-earmark-text"></i>
              </div>
              <div className="overview-content">
                <h4>Document Processing</h4>
                <p>156 documents in queue</p>
                <div className="progress-bar">
                  <div className="progress-fill" style={{width: '45%'}}></div>
                </div>
              </div>
            </div>
            
            <div className="overview-card">
              <div className="overview-icon">
                <i className="bi bi-credit-card"></i>
              </div>
              <div className="overview-content">
                <h4>Revenue Today</h4>
                <p>$2,456 processed</p>
                <div className="progress-bar">
                  <div className="progress-fill" style={{width: '85%'}}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;