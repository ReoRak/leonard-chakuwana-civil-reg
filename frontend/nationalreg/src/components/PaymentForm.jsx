import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import fetchInstance from '../utils/fetchInstance';
import Spinner from './Spinner';
import './PaymentForm.css';

const PaymentForm = ({ bookingId, onPaymentCreated }) => {
  const { token } = useAuth();
  const [accountNumber, setAccountNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await fetchInstance.post('payments/', {
        booking: bookingId,
        account_number: accountNumber,
      }, {}, token);
      const data = await res.json();
      setSuccess('Payment submitted successfully!');
      setAccountNumber('');
      if (onPaymentCreated) onPaymentCreated();
    } catch (err) {
      console.error('Error creating payment:', err);
      setError(err.message || 'Payment failed. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="payment-form-container">
      <div className="payment-form-card">
        <div className="payment-form-header">
          <div className="payment-form-icon">
            <i className="bi bi-credit-card"></i>
          </div>
          <div className="payment-form-title-section">
            <h3 className="payment-form-title">Make Payment</h3>
            <p className="payment-form-subtitle">Complete your payment for this booking</p>
          </div>
        </div>

        {error && (
          <div className="payment-form-alert payment-form-alert-error">
            <i className="bi bi-exclamation-triangle"></i>
            <span>{error}</span>
          </div>
        )}
        
        {success && (
          <div className="payment-form-alert payment-form-alert-success">
            <i className="bi bi-check-circle"></i>
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="payment-form">
          <div className="form-section">
            <h4 className="form-section-title">
              <i className="bi bi-bank"></i>
              Payment Details
            </h4>
            
            <div className="form-group">
              <label className="form-label">Account Number</label>
              <div className="form-input-group">
                <span className="form-input-icon">
                  <i className="bi bi-credit-card-2-front"></i>
                </span>
                <input 
                  type="text" 
                  className="form-input" 
                  value={accountNumber} 
                  onChange={e => setAccountNumber(e.target.value)} 
                  required 
                  placeholder="Enter your account number"
                />
              </div>
              <small className="form-help-text">
                <i className="bi bi-info-circle"></i>
                Enter the account number associated with your booking
              </small>
            </div>

            <div className="payment-info-card">
              <div className="payment-info-header">
                <i className="bi bi-shield-check"></i>
                <span>Secure Payment</span>
              </div>
              <div className="payment-info-content">
                <div className="payment-info-item">
                  <i className="bi bi-lock"></i>
                  <span>Your payment is processed securely</span>
                </div>
                <div className="payment-info-item">
                  <i className="bi bi-clock"></i>
                  <span>Payment will be processed immediately</span>
                </div>
                <div className="payment-info-item">
                  <i className="bi bi-receipt"></i>
                  <span>You'll receive a payment confirmation</span>
                </div>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button 
              type="submit" 
              className="payment-submit-btn"
              disabled={loading || !accountNumber.trim()}
            >
              {loading ? (
                <>
                  <div className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></div>
                  Processing Payment...
                </>
              ) : (
                <>
                  <i className="bi bi-credit-card"></i>
                  Process Payment
                </>
              )}
            </button>
          </div>

          {loading && (
            <div className="payment-form-spinner">
              <Spinner size={32} text="Processing your payment..." />
            </div>
          )}
        </form>

        <div className="payment-footer">
          <div className="payment-security-badges">
            <div className="security-badge">
              <i className="bi bi-shield-lock"></i>
              <span>SSL Secured</span>
            </div>
            <div className="security-badge">
              <i className="bi bi-check-circle"></i>
              <span>Verified</span>
            </div>
            <div className="security-badge">
              <i className="bi bi-lock"></i>
              <span>Encrypted</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentForm;