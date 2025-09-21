import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import NavButtons from './NavButtons';
import './HomeModern.css';

const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Helper to get dashboard route based on user role
  const getDashboardRoute = () => {
    if (!user) return '/dashboard';
    if (user.role && user.role.toLowerCase() === 'admin') return '/admin';
    return '/dashboard';
  };

  const requireLogin = (cb) => {
    if (!user) {
      navigate('/login');
    } else if (cb) {
      cb();
    }
  };

  return (
    <div className="modern-home-container">
      {/* Navigation Buttons */}
      <div className="nav-buttons-container">
        <NavButtons />
      </div>
      
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">
            <i className="bi bi-shield-check"></i>
            <span>Official Government Portal</span>
          </div>
          <h1 className="hero-title">
            <span className="gradient-text">Civil Registry</span>
            <br />
            <span className="subtitle">Digital Services Portal</span>
          </h1>
          <p className="hero-description">
            {user
              ? <>Welcome back, <strong>{user?.username ? user.username.charAt(0).toUpperCase() + user.username.slice(1) : 'User'}</strong>! Access your services below.</>
              : <>Transform your civil registry experience with our cutting-edge digital platform. Access services, manage documents, and book appointments seamlessly.</>
            }
          </p>
          {!user && (
            <div className="hero-actions">
              <button 
                className="hero-btn primary"
                onClick={() => navigate('/login')}
              >
                <i className="bi bi-box-arrow-in-right"></i>
                Sign In
              </button>
              <button 
                className="hero-btn secondary"
                onClick={() => navigate('/register')}
              >
                <i className="bi bi-person-plus"></i>
                Create Account
              </button>
            </div>
          )}
        </div>
        
        {/* Floating Visual Elements */}
        <div className="hero-visual">
          <div className="floating-elements">
            <div className="floating-element">
              <i className="bi bi-building"></i>
            </div>
            <div className="floating-element">
              <i className="bi bi-file-earmark-text"></i>
            </div>
            <div className="floating-element">
              <i className="bi bi-calendar-check"></i>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="services-section">
        <div className="services-container">
          <div className="section-header">
            <h2 className="section-title">Our Services</h2>
            <p className="section-subtitle">Discover our comprehensive range of digital civil registry services designed to make your life easier</p>
          </div>
          
          <div className="services-grid">
            {/* Book an Office - Users only */}
            {user && (
              <div className="service-card" onClick={() => requireLogin(() => navigate('/dashboard'))}>
                <div className="service-card-header">
                  <div className="service-icon">
                    <i className="bi bi-building"></i>
                  </div>
                  <div className="service-image">
                    <img 
                      src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80" 
                      alt="Modern Office Building"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                </div>
                <div className="service-card-body">
                  <h3 className="service-title">Book an Office</h3>
                  <p className="service-description">
                    Reserve a time slot at your nearest registry office for in-person services and consultations with our advanced booking system.
                  </p>
                  <div className="service-features">
                    <span className="feature-tag">Online Booking</span>
                    <span className="feature-tag">Real-time Availability</span>
                    <span className="feature-tag">Instant Confirmation</span>
                  </div>
                </div>
                <div className="service-card-footer">
                  <span className="service-cta">
                    Book Now <i className="bi bi-arrow-right"></i>
                  </span>
                </div>
              </div>
            )}

            {/* Get Certificates - All users */}
            <div className="service-card" onClick={() => requireLogin(() => navigate(getDashboardRoute()))}>
              <div className="service-card-header">
                <div className="service-icon">
                  <i className="bi bi-file-earmark-text"></i>
                </div>
                <div className="service-image">
                  <img 
                    src="https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=800&q=80" 
                    alt="Official Documents"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                </div>
              </div>
              <div className="service-card-body">
                <h3 className="service-title">Get Certificates</h3>
                <p className="service-description">
                  Apply for and download official certificates, birth records, marriage licenses, and other civil documents online with secure digital delivery.
                </p>
                <div className="service-features">
                  <span className="feature-tag">Digital Delivery</span>
                  <span className="feature-tag">Secure Processing</span>
                  <span className="feature-tag">Fast Turnaround</span>
                </div>
              </div>
              <div className="service-card-footer">
                <span className="service-cta">
                  Apply Now <i className="bi bi-arrow-right"></i>
                </span>
              </div>
            </div>

            {/* Document Management - All users */}
            <div className="service-card" onClick={() => requireLogin(() => navigate(getDashboardRoute()))}>
              <div className="service-card-header">
                <div className="service-icon">
                  <i className="bi bi-folder-check"></i>
                </div>
                <div className="service-image">
                  <img 
                    src="https://images.unsplash.com/photo-1516387938699-a93567ec168e?auto=format&fit=crop&w=800&q=80" 
                    alt="Document Management"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                </div>
              </div>
              <div className="service-card-body">
                <h3 className="service-title">Document Management</h3>
                <p className="service-description">
                  Track your document requests, view processing status, and manage all your civil registry documents in one secure location.
                </p>
                <div className="service-features">
                  <span className="feature-tag">Status Tracking</span>
                  <span className="feature-tag">Secure Storage</span>
                  <span className="feature-tag">Easy Access</span>
                </div>
              </div>
              <div className="service-card-footer">
                <span className="service-cta">
                  Manage Documents <i className="bi bi-arrow-right"></i>
                </span>
              </div>
            </div>

            {/* Payment Services - All users */}
            <div className="service-card" onClick={() => requireLogin(() => navigate(getDashboardRoute()))}>
              <div className="service-card-header">
                <div className="service-icon">
                  <i className="bi bi-credit-card"></i>
                </div>
                <div className="service-image">
                  <img 
                    src="https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=800&q=80" 
                    alt="Payment Services"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                </div>
              </div>
              <div className="service-card-body">
                <h3 className="service-title">Payment Services</h3>
                <p className="service-description">
                  Make secure payments for services, fees, and certificates with our integrated payment processing system.
                </p>
                <div className="service-features">
                  <span className="feature-tag">Secure Payments</span>
                  <span className="feature-tag">Multiple Methods</span>
                  <span className="feature-tag">Instant Processing</span>
                </div>
              </div>
              <div className="service-card-footer">
                <span className="service-cta">
                  Make Payment <i className="bi bi-arrow-right"></i>
                </span>
              </div>
            </div>

            {/* Admin Panel - Admin only */}
            {user && user.role && user.role.toLowerCase() === 'admin' && (
              <div className="service-card admin-card" onClick={() => navigate('/admin')}>
                <div className="service-card-header">
                  <div className="service-icon admin-icon">
                    <i className="bi bi-shield-lock"></i>
                  </div>
                  <div className="service-image">
                    <img 
                      src="https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&w=800&q=80" 
                      alt="Admin Panel"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                </div>
                <div className="service-card-body">
                  <h3 className="service-title">Admin Panel</h3>
                  <p className="service-description">
                    Access comprehensive administrative tools to manage users, bookings, documents, and system settings.
                  </p>
                  <div className="service-features">
                    <span className="feature-tag admin-tag">Full Access</span>
                    <span className="feature-tag admin-tag">System Control</span>
                    <span className="feature-tag admin-tag">Analytics</span>
                  </div>
                </div>
                <div className="service-card-footer">
                  <span className="service-cta">
                    Access Panel <i className="bi bi-arrow-right"></i>
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="features-container">
          <div className="section-header">
            <h2 className="section-title" style={{color: 'white'}}>Why Choose Our Platform?</h2>
            <p className="section-subtitle" style={{color: 'rgba(255, 255, 255, 0.8)'}}>
              Experience the future of civil registry services with our innovative digital platform
            </p>
          </div>
          
          <div className="features-grid">
            <div className="feature-item">
              <div className="feature-icon">
                <i className="bi bi-shield-fill-check"></i>
              </div>
              <h4>Secure & Private</h4>
              <p>Your personal information and documents are protected with enterprise-grade security measures and end-to-end encryption.</p>
            </div>
            
            <div className="feature-item">
              <div className="feature-icon">
                <i className="bi bi-lightning-fill"></i>
              </div>
              <h4>Lightning Fast</h4>
              <p>Process requests and access services in minutes, not days. Our optimized system delivers results at unprecedented speed.</p>
            </div>
            
            <div className="feature-item">
              <div className="feature-icon">
                <i className="bi bi-phone-fill"></i>
              </div>
              <h4>Mobile Optimized</h4>
              <p>Access our platform anytime, anywhere with our fully responsive design that works perfectly on all devices.</p>
            </div>
            
            <div className="feature-item">
              <div className="feature-icon">
                <i className="bi bi-headset"></i>
              </div>
              <h4>24/7 Support</h4>
              <p>Get help when you need it with our round-the-clock customer support and comprehensive help documentation.</p>
            </div>
            
            <div className="feature-item">
              <div className="feature-icon">
                <i className="bi bi-graph-up"></i>
              </div>
              <h4>Real-time Updates</h4>
              <p>Track your requests and receive instant notifications about status changes and important updates.</p>
            </div>
            
            <div className="feature-item">
              <div className="feature-icon">
                <i className="bi bi-award-fill"></i>
              </div>
              <h4>Government Approved</h4>
              <p>Our platform is officially recognized and approved by government authorities for all civil registry services.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;