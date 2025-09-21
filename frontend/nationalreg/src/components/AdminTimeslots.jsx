import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import fetchInstance from '../utils/fetchInstance';
import { toast } from 'react-toastify';
import NavButtons from './NavButtons';
import Spinner from './Spinner';
import './AdminTimeslots.css';

const AdminTimeslots = () => {
  const { token } = useAuth();
  const [timeslots, setTimeslots] = useState([]);
  const [offices, setOffices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingTimeslot, setEditingTimeslot] = useState(null);
  const [formData, setFormData] = useState({
    office: '',
    date: '',
    start: '',
    end: '',
    capacity: 1
  });
  const [submitting, setSubmitting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [officeFilter, setOfficeFilter] = useState('all');

  useEffect(() => {
    if (token) {
      fetchTimeslots();
      fetchOffices();
    }
  }, [token, currentPage]);

  const fetchTimeslots = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchInstance.get(`timeslots/?page=${currentPage}`, {}, token);
      const data = await res.json();
      
      if (Array.isArray(data.results)) {
        setTimeslots(data.results);
        setCurrentPage(data.current_page || currentPage);
        setTotalPages(data.total_pages || 1);
      } else if (Array.isArray(data)) {
        setTimeslots(data);
        setCurrentPage(1);
        setTotalPages(1);
      } else {
        setTimeslots([]);
      }
    } catch (err) {
      console.error('Error fetching timeslots:', err);
      setError('Failed to load timeslots');
    } finally {
      setLoading(false);
    }
  };

  const fetchOffices = async () => {
    try {
      const res = await fetchInstance.get('offices/', {}, token);
      const data = await res.json();
      setOffices(Array.isArray(data) ? data : (Array.isArray(data.results) ? data.results : []));
    } catch (err) {
      console.error('Error fetching offices:', err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      const timeslotData = {
        ...formData,
        office: parseInt(formData.office),
        capacity: parseInt(formData.capacity)
      };

      let res;
      if (editingTimeslot) {
        res = await fetchInstance.put(`timeslots/${editingTimeslot.id}/`, timeslotData, {}, token);
      } else {
        res = await fetchInstance.post('timeslots/', timeslotData, {}, token);
      }

      if (res.ok) {
        toast.success(editingTimeslot ? 'Timeslot updated successfully!' : 'Timeslot created successfully!');
        setShowForm(false);
        setEditingTimeslot(null);
        setFormData({ office: '', date: '', start: '', end: '', capacity: 1 });
        fetchTimeslots();
      } else {
        const errorData = await res.json();
        toast.error(errorData.detail || 'Failed to save timeslot');
      }
    } catch (err) {
      console.error('Error saving timeslot:', err);
      toast.error('Failed to save timeslot');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (timeslot) => {
    setEditingTimeslot(timeslot);
    setFormData({
      office: timeslot.office.toString(),
      date: timeslot.date,
      start: timeslot.start,
      end: timeslot.end,
      capacity: timeslot.capacity.toString()
    });
    setShowForm(true);
  };

  const handleDelete = async (timeslotId) => {
    if (!window.confirm('Are you sure you want to delete this timeslot?')) return;
    
    try {
      const res = await fetchInstance.delete(`timeslots/${timeslotId}/`, {}, token);
      if (res.ok) {
        toast.success('Timeslot deleted successfully!');
        fetchTimeslots();
      } else {
        toast.error('Failed to delete timeslot');
      }
    } catch (err) {
      console.error('Error deleting timeslot:', err);
      toast.error('Failed to delete timeslot');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingTimeslot(null);
    setFormData({ office: '', date: '', start: '', end: '', capacity: 1 });
  };

  const filteredTimeslots = timeslots.filter(timeslot => {
    const matchesSearch = timeslot.office_detail?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         timeslot.date?.includes(searchTerm) ||
                         timeslot.start?.includes(searchTerm) ||
                         timeslot.end?.includes(searchTerm);
    const matchesOffice = officeFilter === 'all' || timeslot.office.toString() === officeFilter;
    return matchesSearch && matchesOffice;
  });

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  if (loading) {
    return (
      <div className="admin-timeslots-container">
        <NavButtons />
        <Spinner text="Loading timeslots..." />
      </div>
    );
  }

  return (
    <div className="admin-timeslots-container">
      <NavButtons />
      
      {/* Header Section */}
      <div className="admin-header">
        <div className="admin-header-content">
          <div className="admin-badge">
            <i className="bi bi-clock"></i>
            <span>Timeslot Management</span>
          </div>
          <h1 className="admin-title">
            <span className="gradient-text">Manage Timeslots</span>
          </h1>
          <p className="admin-subtitle">
            Create and manage appointment timeslots for all offices
          </p>
        </div>
        <div className="admin-header-visual">
          <div className="floating-icons">
            <div className="floating-icon icon-1">
              <i className="bi bi-calendar-plus"></i>
            </div>
            <div className="floating-icon icon-2">
              <i className="bi bi-clock-history"></i>
            </div>
            <div className="floating-icon icon-3">
              <i className="bi bi-building"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="admin-content">
        <div className="container">
          {error ? (
            <div className="error-state">
              <i className="bi bi-exclamation-triangle"></i>
              <h4>Error Loading Timeslots</h4>
              <p>{error}</p>
              <button className="btn btn-primary" onClick={fetchTimeslots}>
                Try Again
              </button>
            </div>
          ) : (
            <>
              {/* Controls Section */}
              <div className="controls-section">
                <div className="search-controls">
                  <div className="search-group">
                    <i className="bi bi-search"></i>
                    <input
                      type="text"
                      className="search-input"
                      placeholder="Search timeslots..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  
                  <div className="filter-group">
                    <select
                      className="filter-select"
                      value={officeFilter}
                      onChange={(e) => setOfficeFilter(e.target.value)}
                    >
                      <option value="all">All Offices</option>
                      {offices.map(office => (
                        <option key={office.id} value={office.id.toString()}>
                          {office.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    className="add-btn"
                    onClick={() => setShowForm(true)}
                  >
                    <i className="bi bi-plus"></i>
                    Add Timeslot
                  </button>
                </div>

                <div className="stats-summary">
                  <div className="stat-item">
                    <span className="stat-label">Total Timeslots</span>
                    <span className="stat-value">{timeslots.length}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Available</span>
                    <span className="stat-value">{timeslots.filter(t => t.remaining > 0).length}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Fully Booked</span>
                    <span className="stat-value">{timeslots.filter(t => t.remaining === 0).length}</span>
                  </div>
                </div>
              </div>

              {/* Timeslots Grid */}
              {filteredTimeslots.length === 0 ? (
                <div className="empty-state">
                  <i className="bi bi-calendar-x"></i>
                  <h4>No Timeslots Found</h4>
                  <p>No timeslots match your current filters.</p>
                </div>
              ) : (
                <div className="timeslots-grid">
                  {filteredTimeslots.map((timeslot, index) => (
                    <div key={timeslot.id} className="timeslot-card" style={{ animationDelay: `${index * 0.1}s` }}>
                      <div className="timeslot-header">
                        <div className="timeslot-icon">
                          <i className="bi bi-clock"></i>
                        </div>
                        <div className="timeslot-info">
                          <h3 className="timeslot-office">{timeslot.office_detail?.name || 'Unknown Office'}</h3>
                          <span className={`capacity-badge ${timeslot.remaining > 0 ? 'available' : 'full'}`}>
                            {timeslot.remaining > 0 ? 'Available' : 'Full'}
                          </span>
                        </div>
                      </div>
                      
                      <div className="timeslot-body">
                        <div className="detail-row">
                          <span className="detail-label">Date:</span>
                          <span className="detail-value">{formatDate(timeslot.date)}</span>
                        </div>
                        
                        <div className="detail-row">
                          <span className="detail-label">Time:</span>
                          <span className="detail-value">{formatTime(timeslot.start)} - {formatTime(timeslot.end)}</span>
                        </div>

                        <div className="detail-row">
                          <span className="detail-label">Capacity:</span>
                          <span className="detail-value">{timeslot.remaining} / {timeslot.capacity}</span>
                        </div>
                      </div>

                      <div className="timeslot-footer">
                        <div className="timeslot-actions">
                          <button
                            className="action-btn edit-btn"
                            onClick={() => handleEdit(timeslot)}
                            title="Edit timeslot"
                          >
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button
                            className="action-btn delete-btn"
                            onClick={() => handleDelete(timeslot.id)}
                            title="Delete timeslot"
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pagination-controls">
                  <button 
                    className="pagination-btn" 
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} 
                    disabled={currentPage === 1 || loading}
                  >
                    <i className="bi bi-chevron-left"></i> Previous
                  </button>
                  <span className="page-info">Page {currentPage} of {totalPages}</span>
                  <button 
                    className="pagination-btn" 
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))} 
                    disabled={currentPage === totalPages || loading}
                  >
                    Next <i className="bi bi-chevron-right"></i>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{editingTimeslot ? 'Edit Timeslot' : 'Add New Timeslot'}</h3>
              <button className="close-btn" onClick={handleCancel}>
                <i className="bi bi-x"></i>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="timeslot-form">
              <div className="form-group">
                <label className="form-label">Office</label>
                <select
                  name="office"
                  value={formData.office}
                  onChange={handleInputChange}
                  className="form-input"
                  required
                >
                  <option value="">Select an office</option>
                  {offices.map(office => (
                    <option key={office.id} value={office.id.toString()}>
                      {office.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Date</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  className="form-input"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Start Time</label>
                  <input
                    type="time"
                    name="start"
                    value={formData.start}
                    onChange={handleInputChange}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">End Time</label>
                  <input
                    type="time"
                    name="end"
                    value={formData.end}
                    onChange={handleInputChange}
                    className="form-input"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Capacity</label>
                <input
                  type="number"
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleInputChange}
                  className="form-input"
                  min="1"
                  required
                />
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleCancel}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <div className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></div>
                      {editingTimeslot ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    editingTimeslot ? 'Update Timeslot' : 'Create Timeslot'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminTimeslots;
