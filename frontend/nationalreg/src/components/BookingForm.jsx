import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import fetchInstance from '../utils/fetchInstance';
import Spinner from './Spinner';
import './BookingForm.css';

const BookingForm = ({ onBookingCreated }) => {
  const { token } = useAuth();
  const [offices, setOffices] = useState([]);
  const [officesError, setOfficesError] = useState(null);
  const [timeslots, setTimeslots] = useState([]);
  const [selectedOffice, setSelectedOffice] = useState('');
  const [selectedTimeslot, setSelectedTimeslot] = useState('');
  const [docType, setDocType] = useState('PASSPORT');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [bookingInfo, setBookingInfo] = useState(null);

  useEffect(() => {
    // Fetch offices
    fetchInstance.get('offices/', {}, token)
      .then(res => res.json())
      .then(data => {
        const results = Array.isArray(data) ? data : (Array.isArray(data.results) ? data.results : []);
        if (results && results.length >= 0) {
          setOffices(results);
          setOfficesError(null);
        } else {
          setOffices([]);
          setOfficesError((data && (data.detail || data.message)) || 'Failed to load offices.');
        }
      })
      .catch((err) => {
        console.error('Error fetching offices:', err);
        setOffices([]);
        setOfficesError(err.message || 'Failed to load offices.');
      });
  }, [token]);

  useEffect(() => {
    if (selectedOffice) {
      // Fetch timeslots for selected office
      fetchInstance.get(`timeslots/?office=${selectedOffice}`, {}, token)
        .then(res => res.json())
        .then(data => {
          const results = Array.isArray(data) ? data : (Array.isArray(data.results) ? data.results : []);
          setTimeslots(results || []);
          setError(''); // Clear any previous errors
        })
        .catch((err) => {
          console.error('Error fetching timeslots:', err);
          setTimeslots([]);
          setError(err.message || 'Failed to load timeslots.');
        });
    } else {
      setTimeslots([]);
      setSelectedTimeslot('');
    }
  }, [selectedOffice, token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const bookingData = {
        office: parseInt(selectedOffice),
        timeslot: parseInt(selectedTimeslot),
        documents: [{ type: docType, status: 'SUBMITTED' }],
      };
      
      console.log('Sending booking data:', bookingData);
      const res = await fetchInstance.post('bookings/', bookingData, {}, token);
      
      const data = await res.json();
      setSuccess('Booking successful!');
      setBookingInfo(data);
      setSelectedOffice('');
      setSelectedTimeslot('');
      setDocType('PASSPORT');
      if (onBookingCreated) onBookingCreated();
    } catch (err) {
      console.error('Error creating booking:', err);
      setError(err.message || 'Booking failed. Please try again.');
      setBookingInfo(null);
    }
    setLoading(false);
  };

  const documentTypes = [
    { value: 'PASSPORT', label: 'Passport' },
    { value: 'BIRTH_CERTIFICATE', label: 'Birth Certificate' },
    { value: 'MARRIAGE_CERTIFICATE', label: 'Marriage Certificate' },
    { value: 'DEATH_CERTIFICATE', label: 'Death Certificate' },
    { value: 'DIVORCE_CERTIFICATE', label: 'Divorce Certificate' },
    { value: 'NATIONAL_ID', label: 'National ID' },
  ];

  return (
    <div className="booking-form-container">
      <div className="booking-form-card">
        <div className="booking-form-header">
          <div className="booking-form-icon">
            <i className="bi bi-calendar-plus"></i>
          </div>
          <div className="booking-form-title-section">
            <h2 className="booking-form-title">Book an Appointment</h2>
            <p className="booking-form-subtitle">Schedule your civil registry service appointment</p>
          </div>
        </div>

        {error && (
          <div className="booking-form-alert booking-form-alert-error">
            <i className="bi bi-exclamation-triangle"></i>
            <span>{error}</span>
          </div>
        )}
        
        {success && (
          <div className="booking-form-alert booking-form-alert-success">
            <i className="bi bi-check-circle"></i>
            <span>{success}</span>
          </div>
        )}

        {bookingInfo && (
          <div className="booking-success-card">
            <div className="success-icon">
              <i className="bi bi-check-circle-fill"></i>
            </div>
            <h3>Booking Confirmed!</h3>
            <p>Your appointment has been successfully scheduled.</p>
            <div className="booking-details">
              <div className="booking-detail-item">
                <strong>Booking Code:</strong> {bookingInfo.booking_code}
              </div>
              <div className="booking-detail-item">
                <strong>Office:</strong> {bookingInfo.office_detail?.name}
              </div>
              <div className="booking-detail-item">
                <strong>Date:</strong> {bookingInfo.timeslot_detail?.date}
              </div>
              <div className="booking-detail-item">
                <strong>Time:</strong> {bookingInfo.timeslot_detail?.start} - {bookingInfo.timeslot_detail?.end}
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="booking-form">
          <div className="form-section">
            <h3 className="form-section-title">
              <i className="bi bi-building"></i>
              Select Office
            </h3>
            {officesError ? (
              <div className="form-error">
                <i className="bi bi-exclamation-triangle"></i>
                {officesError}
              </div>
            ) : (
              <div className="form-group">
                <label className="form-label">Choose Registry Office</label>
                <div className="form-select-wrapper">
                  <select
                    className="form-select"
                    value={selectedOffice}
                    onChange={(e) => setSelectedOffice(e.target.value)}
                    required
                  >
                    <option value="">Select an office...</option>
                    {offices.map(office => (
                      <option key={office.id} value={office.id}>
                        {office.name} - {office.address}
                      </option>
                    ))}
                  </select>
                  <i className="bi bi-chevron-down form-select-icon"></i>
                </div>
              </div>
            )}
          </div>

          {selectedOffice && (
            <div className="form-section">
              <h3 className="form-section-title">
                <i className="bi bi-clock"></i>
                Select Time Slot
              </h3>
              <div className="form-group">
                <label className="form-label">Available Time Slots</label>
                <div className="timeslots-grid">
                  {timeslots.length === 0 ? (
                    <div className="no-timeslots">
                      <i className="bi bi-calendar-x"></i>
                      <p>No available time slots for this office</p>
                    </div>
                  ) : (
                    timeslots.map(timeslot => (
                      <div
                        key={timeslot.id}
                        className={`timeslot-card ${selectedTimeslot === timeslot.id.toString() ? 'selected' : ''}`}
                        onClick={() => setSelectedTimeslot(timeslot.id.toString())}
                      >
                        <div className="timeslot-date">
                          <i className="bi bi-calendar"></i>
                          {new Date(timeslot.date).toLocaleDateString('en-US', { 
                            weekday: 'short', 
                            month: 'short', 
                            day: 'numeric' 
                          })}
                        </div>
                        <div className="timeslot-time">
                          <i className="bi bi-clock"></i>
                          {timeslot.start} - {timeslot.end}
                        </div>
                        <div className="timeslot-availability">
                          <i className="bi bi-people"></i>
                          {timeslot.remaining} slots available
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="form-section">
            <h3 className="form-section-title">
              <i className="bi bi-file-earmark-text"></i>
              Document Type
            </h3>
            <div className="form-group">
              <label className="form-label">Select Document Type</label>
              <div className="form-select-wrapper">
                <select
                  className="form-select"
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  required
                >
                  {documentTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
                <i className="bi bi-chevron-down form-select-icon"></i>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button 
              type="submit" 
              className="booking-submit-btn"
              disabled={loading || !selectedOffice || !selectedTimeslot}
            >
              {loading ? (
                <>
                  <div className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></div>
                  Creating Booking...
                </>
              ) : (
                <>
                  <i className="bi bi-calendar-check"></i>
                  Book Appointment
                </>
              )}
            </button>
          </div>

          {loading && (
            <div className="booking-form-spinner">
              <Spinner size={32} text="Processing your booking..." />
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default BookingForm;