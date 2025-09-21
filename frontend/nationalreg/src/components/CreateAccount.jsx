import React, { useState } from 'react';
import './FormStyles.css';
import Spinner from './Spinner';

const CreateAccount = ({ onAccountCreated }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [avatar, setAvatar] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('username', username);
      formData.append('password', password);
      formData.append('email', email);
      formData.append('first_name', firstName);
      formData.append('last_name', lastName);
      formData.append('phone', phone);
      if (avatar) formData.append('avatar', avatar);

      const response = await fetch('http://localhost:8000/api/accounts/register/', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) {
        const data = await response.json();
        // Collect all error messages from backend
        let errorMsg = '';
        if (typeof data === 'object' && data !== null) {
          errorMsg = Object.entries(data)
            .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
            .join(' | ');
        } else {
          errorMsg = data.error || 'Failed to create account';
        }
        throw new Error(errorMsg);
      }
      setSuccess('Account created successfully!');
  setUsername('');
  setPassword('');
  setEmail('');
  setFirstName('');
  setLastName('');
  setPhone('');
  setAvatar(null);
      onAccountCreated();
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
            <i className="bi bi-person-plus"></i> Create Account
          </h2>
          <p className="form-subtitle">Join us and start your journey with our services</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          {error && (
            <div className="form-alert form-alert-danger">
              <i className="bi bi-exclamation-triangle"></i>
              {error}
            </div>
          )}
          
          {success && (
            <div className="form-alert form-alert-success">
              <i className="bi bi-check-circle"></i>
              {success}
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
                placeholder="Choose a username"
                required 
              />
            </div>
          </div>
          
          <div className="form-group">
            <label className="form-label">First Name</label>
            <div className="form-input-group">
              <span className="form-input-icon">
                <i className="bi bi-person"></i>
              </span>
              <input 
                type="text" 
                className="form-input" 
                value={firstName} 
                onChange={e => setFirstName(e.target.value)} 
                placeholder="Enter your first name"
                required 
              />
            </div>
          </div>
          
          <div className="form-group">
            <label className="form-label">Last Name</label>
            <div className="form-input-group">
              <span className="form-input-icon">
                <i className="bi bi-person"></i>
              </span>
              <input 
                type="text" 
                className="form-input" 
                value={lastName} 
                onChange={e => setLastName(e.target.value)} 
                placeholder="Enter your last name"
                required 
              />
            </div>
          </div>
          
          <div className="form-group">
            <label className="form-label">Email</label>
            <div className="form-input-group">
              <span className="form-input-icon">
                <i className="bi bi-envelope"></i>
              </span>
              <input 
                type="email" 
                className="form-input" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                placeholder="Enter your email address"
                required 
              />
            </div>
          </div>
          
          <div className="form-group">
            <label className="form-label">Phone</label>
            <div className="form-input-group">
              <span className="form-input-icon">
                <i className="bi bi-telephone"></i>
              </span>
              <input 
                type="text" 
                className="form-input" 
                value={phone} 
                onChange={e => setPhone(e.target.value)} 
                placeholder="Enter your phone number"
                required 
              />
            </div>
          </div>
          
          <div className="form-group">
            <label className="form-label">Profile Picture (Optional)</label>
            <input 
              type="file" 
              accept="image/png, image/jpeg" 
              className="form-file-input" 
              onChange={e => setAvatar(e.target.files?.[0] || null)} 
            />
            <small className="form-text text-muted">Only JPG and PNG images are allowed.</small>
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
                placeholder="Create a secure password"
                required 
              />
            </div>
          </div>
          
                 <button type="submit" className="form-submit-btn" disabled={loading}>
                   {loading ? (
                     <>
                       <div className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></div>
                       Creating Account...
                     </>
                   ) : (
                     <>
                       <i className="bi bi-person-plus"></i>
                       Create Account
                     </>
                   )}
                 </button>
                 
                 {loading && (
                   <div className="mt-3">
                     <Spinner size={32} text="Creating your account..." />
                   </div>
                 )}
        </form>
        
        <div className="form-footer">
          <p className="form-footer-text">
            Already have an account? 
            <a href="/login" className="form-footer-link"> Sign in here</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default CreateAccount;
