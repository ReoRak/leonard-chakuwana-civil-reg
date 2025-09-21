import React, { useEffect, useState } from 'react';
import fetchInstance from '../utils/fetchInstance';
import { useAuth } from '../contexts/AuthContext';
import NavButtons from './NavButtons';
import Spinner from './Spinner';
import './AdminOffices.css';

const AdminOffices = () => {
  const { token } = useAuth();
  const [offices, setOffices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [addData, setAddData] = useState({ name: '', address: '', cell: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const fetchOffices = async (page = 1) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchInstance.get(`offices/?page=${page}`, {}, token);
      const data = await res.json();
      // Handle paginated response
      if (Array.isArray(data.results)) {
        setOffices(data.results);
        setCurrentPage(data.current_page || page);
        setTotalPages(data.total_pages || 1);
      } else if (Array.isArray(data)) {
        setOffices(data);
        setCurrentPage(1);
        setTotalPages(1);
      } else {
        setOffices([]);
        setCurrentPage(1);
        setTotalPages(1);
      }
    } catch (e) {
      console.error('Error fetching offices:', e);
      setError(e.message || 'Could not load offices.');
      setOffices([]);
    }
    setLoading(false);
  };

  useEffect(() => { fetchOffices(); }, [token]);

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      fetchOffices(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      fetchOffices(currentPage - 1);
    }
  };

  const handleEdit = (office) => {
    setEditingId(office.id);
    setEditData({
      name: office.name || '',
      address: office.address || '',
      cell: office.cell || '',
      active: office.active !== false
    });
  };

  const handleSave = async () => {
    try {
      const res = await fetchInstance.patch(`offices/${editingId}/`, editData, {}, token);
      if (res.ok) {
        setSuccess('Office updated successfully!');
        setEditingId(null);
        setEditData({});
        fetchOffices(currentPage);
        setTimeout(() => setSuccess(''), 3000);
      } else {
      const data = await res.json();
        setError(data.detail || 'Failed to update office');
        setTimeout(() => setError(''), 5000);
      }
    } catch (e) {
      setError('Failed to update office');
      setTimeout(() => setError(''), 5000);
    }
  };

  const handleAdd = async () => {
    try {
      const res = await fetchInstance.post('offices/', addData, {}, token);
      if (res.ok) {
        setSuccess('Office added successfully!');
        setAddData({ name: '', address: '', cell: '' });
        setShowAddForm(false);
        fetchOffices(currentPage);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        const data = await res.json();
        setError(data.detail || 'Failed to add office');
        setTimeout(() => setError(''), 5000);
      }
    } catch (e) {
      setError('Failed to add office');
      setTimeout(() => setError(''), 5000);
    }
  };

  const handleDelete = async (officeId) => {
    if (!window.confirm('Are you sure you want to delete this office?')) return;
    try {
      const res = await fetchInstance.delete(`offices/${officeId}/`, {}, token);
      if (res.ok) {
        setSuccess('Office deleted successfully!');
        fetchOffices(currentPage);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError('Failed to delete office');
        setTimeout(() => setError(''), 5000);
      }
    } catch (e) {
      setError('Failed to delete office');
      setTimeout(() => setError(''), 5000);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditData({});
    setShowAddForm(false);
    setAddData({ name: '', address: '', cell: '' });
  };

  // Filter offices based on search
  const filteredOffices = offices.filter(office => 
    office.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    office.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    office.cell?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="admin-offices-container">
      <NavButtons />
      
      {/* Header Section */}
      <div className="admin-header">
        <div className="admin-header-content">
          <div className="admin-badge">
            <i className="bi bi-building"></i>
            <span>Office Management</span>
          </div>
          <h1 className="admin-title">
            <span className="gradient-text">Manage Offices</span>
          </h1>
          <p className="admin-subtitle">
            Configure registry offices, locations, and contact information
          </p>
        </div>
        <div className="admin-stats">
          <div className="stat-item">
            <div className="stat-value">{offices.length}</div>
            <div className="stat-label">Total Offices</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{offices.filter(o => o.active).length}</div>
            <div className="stat-label">Active Offices</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{offices.filter(o => !o.active).length}</div>
            <div className="stat-label">Inactive Offices</div>
          </div>
        </div>
      </div>

      {/* Controls Section */}
      <div className="admin-controls">
        <div className="container">
          <div className="controls-row">
            <div className="search-box">
              <i className="bi bi-search"></i>
              <input
                type="text"
                placeholder="Search offices..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
            <button 
              className="add-btn"
              onClick={() => setShowAddForm(true)}
            >
              <i className="bi bi-plus"></i>
              Add Office
            </button>
            <button 
              className="refresh-btn"
              onClick={() => fetchOffices(currentPage)}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise"></i>
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Add Office Form */}
      {showAddForm && (
        <div className="add-office-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Add New Office</h3>
              <button className="close-btn" onClick={handleCancel}>
                <i className="bi bi-x"></i>
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Office Name</label>
                <input
                  type="text"
                  value={addData.name}
                  onChange={(e) => setAddData({...addData, name: e.target.value})}
                  className="form-input"
                  placeholder="Enter office name"
                />
              </div>
              <div className="form-group">
                <label>Address</label>
                <textarea
                  value={addData.address}
                  onChange={(e) => setAddData({...addData, address: e.target.value})}
                  className="form-textarea"
                  placeholder="Enter office address"
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label>Contact Cell</label>
                <input
                  type="text"
                  value={addData.cell}
                  onChange={(e) => setAddData({...addData, cell: e.target.value})}
                  className="form-input"
                  placeholder="Enter contact number"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="cancel-btn" onClick={handleCancel}>
                Cancel
              </button>
              <button className="save-btn" onClick={handleAdd}>
                Add Office
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Content Section */}
      <div className="admin-content">
        <div className="container">
          {loading ? (
            <Spinner text="Loading offices..." />
          ) : error ? (
            <div className="error-state">
              <i className="bi bi-exclamation-triangle"></i>
              <h4>Error Loading Offices</h4>
              <p>{error}</p>
              <button className="btn btn-primary" onClick={() => fetchOffices(currentPage)}>
                Try Again
              </button>
            </div>
          ) : filteredOffices.length === 0 ? (
            <div className="empty-state">
              <i className="bi bi-building-x"></i>
              <h4>No Offices Found</h4>
              <p>No offices match your current search.</p>
            </div>
          ) : (
            <div className="offices-grid">
              {filteredOffices.map((office, index) => (
                <div key={office.id} className="office-card" style={{ animationDelay: `${index * 0.1}s` }}>
                  <div className="office-header">
                    <div className="office-icon">
                      <i className="bi bi-building"></i>
                    </div>
                    <div className="office-status">
                      <span className={`status-badge ${office.active ? 'active' : 'inactive'}`}>
                        {office.active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>

                  <div className="office-content">
                    <h3 className="office-name">{office.name}</h3>
                    
                    <div className="office-details">
                      <div className="detail-item">
                        <i className="bi bi-geo-alt"></i>
                        <span>{office.address}</span>
                      </div>
                      {office.cell && (
                        <div className="detail-item">
                          <i className="bi bi-telephone"></i>
                          <span>{office.cell}</span>
                </div>
                      )}
                      <div className="detail-item">
                        <i className="bi bi-hash"></i>
                        <span>ID: {office.id}</span>
                      </div>
                    </div>

                    {editingId === office.id ? (
                      <div className="edit-form">
                        <div className="form-group">
                          <label>Office Name</label>
                          <input
                            type="text"
                            value={editData.name}
                            onChange={(e) => setEditData({...editData, name: e.target.value})}
                            className="form-input"
                          />
                        </div>
                        <div className="form-group">
                          <label>Address</label>
                          <textarea
                            value={editData.address}
                            onChange={(e) => setEditData({...editData, address: e.target.value})}
                            className="form-textarea"
                            rows="2"
                          />
                        </div>
                        <div className="form-group">
                          <label>Contact Cell</label>
                          <input
                            type="text"
                            value={editData.cell}
                            onChange={(e) => setEditData({...editData, cell: e.target.value})}
                            className="form-input"
                          />
                        </div>
                        <div className="form-group">
                          <label className="checkbox-label">
                            <input
                              type="checkbox"
                              checked={editData.active}
                              onChange={(e) => setEditData({...editData, active: e.target.checked})}
                            />
                            <span className="checkmark"></span>
                            Active Office
                          </label>
                        </div>
                </div>
                    ) : (
                      <div className="office-actions">
                        <button 
                          className="action-btn edit-btn"
                          onClick={() => handleEdit(office)}
                        >
                          <i className="bi bi-pencil"></i>
                          Edit
                        </button>
                        <button 
                          className="action-btn delete-btn"
                          onClick={() => handleDelete(office.id)}
                        >
                          <i className="bi bi-trash"></i>
                          Delete
                        </button>
                      </div>
                  )}
                </div>

                  {editingId === office.id && (
                    <div className="edit-actions">
                      <button 
                        className="save-btn"
                        onClick={handleSave}
                      >
                        <i className="bi bi-check"></i>
                        Save
                      </button>
                      <button 
                        className="cancel-btn"
                        onClick={handleCancel}
                      >
                        <i className="bi bi-x"></i>
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {offices.length > 0 && (
            <div className="pagination-section">
              <div className="pagination-info">
                Showing {filteredOffices.length} of {offices.length} offices
              </div>
              <div className="pagination-controls">
                <button 
                  className="pagination-btn" 
                  onClick={prevPage}
                  disabled={currentPage === 1 || loading}
                >
                  <i className="bi bi-chevron-left"></i> Previous
                </button>
                <span className="page-info">Page {currentPage} of {totalPages}</span>
                <button 
                  className="pagination-btn" 
                  onClick={nextPage}
                  disabled={currentPage === totalPages || loading}
                >
                  Next <i className="bi bi-chevron-right"></i>
                </button>
              </div>
            </div>
          )}
          </div>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="alert alert-success">
          <i className="bi bi-check-circle"></i>
          {success}
        </div>
      )}
      {error && (
        <div className="alert alert-danger">
          <i className="bi bi-exclamation-triangle"></i>
          {error}
        </div>
      )}
    </div>
  );
};

export default AdminOffices;