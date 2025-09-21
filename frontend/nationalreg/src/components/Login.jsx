import React, { useState } from 'react';
import './FormStyles.css';
import Spinner from './Spinner';

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/accounts/auth/token/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        // Show backend error message if available
        let errorMsg = 'Invalid credentials';
        if (typeof data === 'object' && data !== null) {
          errorMsg = Object.entries(data)
            .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
            .join(' | ');
        }
        throw new Error(errorMsg);
      }
      // Expecting { access: token, user: { ...user fields... } }
      if (data && data.access && data.user) {
        onLogin(data.user, data.access);
      } else {
        throw new Error('Invalid login response from server');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modern-form-container">
      <div className="modern-form-card">
        <div className="form-header">
          <h2 className="form-title">
            <i className="bi bi-box-arrow-in-right"></i> Welcome Back
          </h2>
          <p className="form-subtitle">Sign in to your account to continue</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          {error && (
            <div className="form-alert form-alert-danger">
              <i className="bi bi-exclamation-triangle"></i>
              {error}
            </div>
          )}
          
          <div className="form-group">
            <label className="form-label">Username</label>
            <div className="form-input-group">
              <span className="form-input-icon">
                <i className="bi bi-person"></i>
              </span>
              <input 
                type="text" 
                className="form-input" 
                value={username} 
                onChange={e => setUsername(e.target.value)} 
                placeholder="Enter your username"
                required 
              />
            </div>
          </div>
          
          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="form-input-group">
              <span className="form-input-icon">
                <i className="bi bi-lock"></i>
              </span>
              <input 
                type="password" 
                className="form-input" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                placeholder="Enter your password"
                required 
              />
            </div>
          </div>
          
                 <button type="submit" className="form-submit-btn" disabled={loading}>
                   {loading ? (
                     <>
                       <div className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></div>
                       Signing In...
                     </>
                   ) : (
                     <>
                       <i className="bi bi-box-arrow-in-right"></i>
                       Sign In
                     </>
                   )}
                 </button>
                 
                 {loading && (
                   <div className="mt-3">
                     <Spinner size={32} text="Authenticating..." />
                   </div>
                 )}
        </form>
        
        <div className="form-footer">
          <p className="form-footer-text">
            Don't have an account? 
            <a href="/register" className="form-footer-link"> Create one here</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
