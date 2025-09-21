
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './App.css';


import Home from './components/Home';
import Login from './components/Login';
import CreateAccount from './components/CreateAccount';
import AdminDashboard from './components/AdminDashboard';
import AdminPanel from './components/AdminPanel';
import UserDashboard from './components/UserDashboard';
import AdminBookings from './components/AdminBookings';
import AdminUsers from './components/AdminUsers';
import AdminOffices from './components/AdminOffices';
import AdminDocuments from './components/AdminDocuments';
import AdminPayments from './components/AdminPayments';
import AdminTimeslots from './components/AdminTimeslots';
import NotificationSystem from './components/NotificationSystem';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Footer from './components/Footer';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';





function AppRoutes() {
  const { user, login, logout, loading } = useAuth();
  const role = user?.role?.toLowerCase() || 'user';
  const [navCollapsed, setNavCollapsed] = React.useState(true);

  const handleNavToggle = () => setNavCollapsed((prev) => !prev);
  const closeNav = () => setNavCollapsed(true);

  return (
    <Router>
      {/* Modern Top Navbar */}
      <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm border-bottom">
        <div className="container-fluid">
          <Link className="navbar-brand d-flex align-items-center" to="/" onClick={closeNav} style={{fontWeight: '700', fontSize: '1.5rem', color: '#2563eb'}}>
            <i className="bi bi-building me-2" style={{fontSize: '1.8rem'}}></i>
            <span style={{background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>
              Civil Registry
            </span>
          </Link>
          
          <button 
            className="navbar-toggler border-0" 
            type="button" 
            aria-controls="navbarNav" 
            aria-expanded={!navCollapsed} 
            aria-label="Toggle navigation" 
            onClick={handleNavToggle}
            style={{boxShadow: 'none'}}
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          
          <div className={`collapse navbar-collapse${navCollapsed ? '' : ' show'}`} id="navbarNav">
            <ul className="navbar-nav ms-auto mb-2 mb-lg-0 align-items-center">
              {!user && (
                <>
                  <li className="nav-item me-3">
                    <Link 
                      className="nav-link d-flex align-items-center px-3 py-2 rounded-pill" 
                      to="/login" 
                      onClick={closeNav}
                      style={{
                        color: '#6b7280',
                        fontWeight: '500',
                        transition: 'all 0.3s ease',
                        textDecoration: 'none'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.color = '#2563eb';
                        e.target.style.backgroundColor = '#f3f4f6';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.color = '#6b7280';
                        e.target.style.backgroundColor = 'transparent';
                      }}
                    >
                      <i className="bi bi-box-arrow-in-right me-2"></i> 
                      Login
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link 
                      className="nav-link d-flex align-items-center px-4 py-2 rounded-pill" 
                      to="/register" 
                      onClick={closeNav}
                      style={{
                        backgroundColor: '#2563eb',
                        color: 'white',
                        fontWeight: '600',
                        transition: 'all 0.3s ease',
                        textDecoration: 'none'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = '#1d4ed8';
                        e.target.style.transform = 'translateY(-1px)';
                        e.target.style.boxShadow = '0 4px 12px rgba(37, 99, 235, 0.3)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = '#2563eb';
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = 'none';
                      }}
                    >
                      <i className="bi bi-person-plus me-2"></i> 
                      Create Account
                    </Link>
                  </li>
                </>
              )}
              
              {user && (
                <>
                  <li className="nav-item me-3">
                    <div className="d-flex align-items-center px-3 py-2 rounded-pill" style={{
                      backgroundColor: '#f8fafc', 
                      border: '1px solid #e2e8f0'
                    }}>
                      <div className="d-flex align-items-center justify-content-center me-2" style={{
                        width: '32px',
                        height: '32px',
                        backgroundColor: '#2563eb',
                        borderRadius: '50%',
                        color: 'white',
                        fontSize: '0.875rem',
                        fontWeight: '600'
                      }}>
                        {user.username?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      <div>
                        <div style={{fontWeight: '600', color: '#1f2937', fontSize: '0.875rem'}}>
                          {user.username}
                        </div>
                        <div style={{fontSize: '0.75rem', color: '#6b7280'}}>
                          {role === 'admin' ? 'Administrator' : 'User'}
                        </div>
                      </div>
                    </div>
                  </li>
                  <li className="nav-item">
                    <button 
                      className="btn d-flex align-items-center px-4 py-2 rounded-pill border-0" 
                      onClick={() => { logout(); closeNav(); }}
                      style={{
                        backgroundColor: '#ef4444',
                        color: 'white',
                        fontWeight: '600',
                        transition: 'all 0.3s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = '#dc2626';
                        e.target.style.transform = 'translateY(-1px)';
                        e.target.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.3)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = '#ef4444';
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = 'none';
                      }}
                    >
                      <i className="bi bi-box-arrow-right me-2"></i> 
                      Logout
                    </button>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      </nav>
      <div className="d-flex flex-column min-vh-100">
        <div className="d-flex flex-grow-1 justify-content-center">
          {/* Main content area (side navbar removed) */}
          <div className='w-100' style={{maxWidth: '1400px'}}>
            {loading ? (
              <div className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            ) : (
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={user ? <Navigate to={role === 'admin' ? '/admin' : '/dashboard'} replace /> : <Login onLogin={login} />} />
                <Route path="/register" element={user ? <Navigate to={role === 'admin' ? '/admin' : '/dashboard'} replace /> : <CreateAccount onAccountCreated={() => {}} />} />
                <Route path="/admin" element={user && role === 'admin' ? <AdminPanel /> : <Navigate to="/login" />} />
                <Route path="/admin/dashboard" element={user && role === 'admin' ? <AdminDashboard user={user} /> : <Navigate to="/login" />} />
                <Route path="/dashboard" element={user && role !== 'admin' ? <UserDashboard user={user} /> : <Navigate to="/login" />} />
                <Route path="/admin/bookings" element={user && role === 'admin' ? <AdminBookings /> : <Navigate to="/login" />} />
                <Route path="/admin/users" element={user && role === 'admin' ? <AdminUsers /> : <Navigate to="/login" />} />
                <Route path="/admin/offices" element={user && role === 'admin' ? <AdminOffices /> : <Navigate to="/login" />} />
                <Route path="/admin/documents" element={user && role === 'admin' ? <AdminDocuments /> : <Navigate to="/login" />} />
                <Route path="/admin/payments" element={user && role === 'admin' ? <AdminPayments /> : <Navigate to="/login" />} />
                <Route path="/admin/timeslots" element={user && role === 'admin' ? <AdminTimeslots /> : <Navigate to="/login" />} />
              </Routes>
            )}
          </div>
        </div>
        <Footer />
      </div>
    </Router>
  );
}


function App() {
  return (
    <AuthProvider>
      <AppRoutes />
      <NotificationSystem />
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar newestOnTop closeOnClick pauseOnFocusLoss draggable pauseOnHover />
    </AuthProvider>
  );
}

export default App;

