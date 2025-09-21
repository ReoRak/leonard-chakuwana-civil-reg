import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import fetchInstance from '../utils/fetchInstance';
import { toast } from 'react-toastify';
import NavButtons from './NavButtons';
import Spinner from './Spinner';
import './AdminDocuments.css';

const AdminDocuments = () => {
  const { token } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingPrice, setEditingPrice] = useState({});
  const [updating, setUpdating] = useState({});
  const [tempPrices, setTempPrices] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priceFilter, setPriceFilter] = useState('all');
  const [sortBy, setSortBy] = useState('type');

  useEffect(() => {
    const fetchData = async () => {
      if (!token) return;
      
      setLoading(true);
      setError('');
      
      try {
        const res = await fetchInstance.get('documents/', {}, token);
        
        if (res.ok) {
          const data = await res.json();
          
          if (Array.isArray(data.results)) {
            setDocuments(data.results);
            setCurrentPage(data.current_page || 1);
            setTotalPages(data.total_pages || 1);
          } else if (Array.isArray(data)) {
            setDocuments(data);
            setCurrentPage(1);
            setTotalPages(1);
          } else {
            setDocuments([]);
            setCurrentPage(1);
            setTotalPages(1);
          }
        } else {
          setError('Failed to load documents');
        }
      } catch (err) {
        console.error('Error:', err);
        setError('Failed to load documents');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  const handlePriceEdit = (docId, currentPrice) => {
    setEditingPrice(prev => ({ ...prev, [docId]: true }));
    setTempPrices(prev => ({ ...prev, [docId]: currentPrice || '' }));
  };

  const handlePriceChange = (docId, value) => {
    setTempPrices(prev => ({ ...prev, [docId]: value }));
  };

  const handlePriceSave = async (docId) => {
    const newPrice = tempPrices[docId];
    const priceValue = newPrice === '' ? null : parseFloat(newPrice);
    
    setUpdating(prev => ({ ...prev, [docId]: true }));
    
    try {
      const res = await fetchInstance.patch(`documents/${docId}/`, { price: priceValue }, {}, token);
      
      if (res.ok) {
        setDocuments(prev => prev.map(doc => 
          doc.id === docId ? { ...doc, price: priceValue } : doc
        ));
        toast.success('Price updated successfully!');
        setEditingPrice(prev => ({ ...prev, [docId]: false }));
      } else {
        const data = await res.json();
        toast.error(data.detail || 'Failed to update price');
      }
    } catch (err) {
      console.error('Error updating price:', err);
      toast.error('Failed to update price');
    } finally {
      setUpdating(prev => ({ ...prev, [docId]: false }));
    }
  };

  const handlePriceCancel = (docId) => {
    setEditingPrice(prev => ({ ...prev, [docId]: false }));
    setTempPrices(prev => ({ ...prev, [docId]: undefined }));
  };

  // Filter and sort documents
  const filteredAndSortedDocuments = React.useMemo(() => {
    let filtered = documents.filter(doc => {
      const matchesSearch = doc.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           doc.collection_code?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || doc.status?.toLowerCase() === statusFilter.toLowerCase();
      const matchesPrice = priceFilter === 'all' || 
                          (priceFilter === 'priced' && doc.price !== null && doc.price !== undefined) ||
                          (priceFilter === 'unpriced' && (doc.price === null || doc.price === undefined));
      return matchesSearch && matchesStatus && matchesPrice;
    });

    // Sort documents
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'type':
          return (a.type || '').localeCompare(b.type || '');
        case 'price':
          return (b.price || 0) - (a.price || 0);
        case 'status':
          return (a.status || '').localeCompare(b.status || '');
        case 'id':
          return a.id - b.id;
        default:
          return 0;
      }
    });

    return filtered;
  }, [documents, searchTerm, statusFilter, priceFilter, sortBy]);

  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'READY_FOR_COLLECTION': return 'success';
      case 'IN_PROCESS': return 'warning';
      case 'COLLECTED': return 'info';
      case 'SUBMITTED': return 'secondary';
      default: return 'secondary';
    }
  };

  const getTypeLabel = (type) => {
    return type?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Unknown';
  };

  const getStatusLabel = (status) => {
    return status?.replace(/_/g, ' ').toUpperCase() || 'UNKNOWN';
  };

  const formatPrice = (price) => {
    if (price === null || price === undefined) return 'Not Set';
    return `$${parseFloat(price).toFixed(2)}`;
  };

  if (loading) {
    return (
      <div className="admin-documents-container">
        <NavButtons />
        <Spinner text="Loading documents..." />
      </div>
    );
  }

  return (
    <div className="admin-documents-container">
      <NavButtons />
      
      {/* Header Section */}
      <div className="admin-header">
        <div className="admin-header-content">
          <div className="admin-badge">
            <i className="bi bi-file-earmark-text"></i>
            <span>Document Management</span>
          </div>
          <h1 className="admin-title">
            <span className="gradient-text">Manage Documents</span>
          </h1>
          <p className="admin-subtitle">
            Oversee all document requests, set prices, and track their status
          </p>
        </div>
        <div className="admin-header-visual">
          <div className="floating-icons">
            <div className="floating-icon icon-1">
              <i className="bi bi-file-earmark-plus"></i>
            </div>
            <div className="floating-icon icon-2">
              <i className="bi bi-currency-dollar"></i>
            </div>
            <div className="floating-icon icon-3">
              <i className="bi bi-check-circle"></i>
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
              <h4>Error Loading Documents</h4>
              <p>{error}</p>
              <button className="btn btn-primary" onClick={() => window.location.reload()}>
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
                      placeholder="Search documents..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  
                  <div className="filter-group">
                    <select
                      className="filter-select"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option value="all">All Status</option>
                      <option value="submitted">Submitted</option>
                      <option value="in_process">In Process</option>
                      <option value="ready_for_collection">Ready for Collection</option>
                      <option value="collected">Collected</option>
                    </select>
                  </div>

                  <div className="filter-group">
                    <select
                      className="filter-select"
                      value={priceFilter}
                      onChange={(e) => setPriceFilter(e.target.value)}
                    >
                      <option value="all">All Prices</option>
                      <option value="priced">Priced</option>
                      <option value="unpriced">Unpriced</option>
                    </select>
                  </div>

                  <div className="filter-group">
                    <select
                      className="filter-select"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      <option value="type">Sort by Type</option>
                      <option value="price">Sort by Price</option>
                      <option value="status">Sort by Status</option>
                      <option value="id">Sort by ID</option>
                    </select>
                  </div>
                </div>

                <div className="stats-summary">
                  <div className="stat-item">
                    <span className="stat-label">Total Documents</span>
                    <span className="stat-value">{documents.length}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Priced</span>
                    <span className="stat-value">{documents.filter(d => d.price !== null && d.price !== undefined).length}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Unpriced</span>
                    <span className="stat-value">{documents.filter(d => d.price === null || d.price === undefined).length}</span>
                  </div>
                </div>
              </div>

              {/* Documents Grid */}
              {filteredAndSortedDocuments.length === 0 ? (
                <div className="empty-state">
                  <i className="bi bi-file-earmark-x"></i>
                  <h4>No Documents Found</h4>
                  <p>No documents match your current filters.</p>
                </div>
              ) : (
                <div className="documents-grid">
                  {filteredAndSortedDocuments.map((doc, index) => (
                    <div key={doc.id} className="document-card" style={{ animationDelay: `${index * 0.1}s` }}>
                      <div className="document-header">
                        <div className="document-icon">
                          <i className="bi bi-file-earmark-text"></i>
                        </div>
                        <div className="document-info">
                          <h3 className="document-title">{getTypeLabel(doc.type)}</h3>
                          <span className={`status-badge status-${getStatusColor(doc.status)}`}>
                            {getStatusLabel(doc.status)}
                          </span>
                        </div>
                      </div>
                      
                      <div className="document-body">
                        <div className="detail-row">
                          <span className="detail-label">ID:</span>
                          <span className="detail-value">#{doc.id}</span>
                        </div>
                        
                        {doc.collection_code && (
                          <div className="detail-row">
                            <span className="detail-label">Collection Code:</span>
                            <span className="detail-value">{doc.collection_code}</span>
                          </div>
                        )}

                        <div className="price-section">
                          <span className="detail-label">Price:</span>
                          {editingPrice[doc.id] ? (
                            <div className="price-edit-group">
                              <div className="price-input-group">
                                <span className="currency-symbol">$</span>
                                <input
                                  type="number"
                                  className="price-input"
                                  value={tempPrices[doc.id] || ''}
                                  onChange={(e) => handlePriceChange(doc.id, e.target.value)}
                                  min="0"
                                  step="0.01"
                                  placeholder="0.00"
                                  disabled={updating[doc.id]}
                                />
                              </div>
                              <div className="price-actions">
                                <button
                                  className="price-btn save-btn"
                                  onClick={() => handlePriceSave(doc.id)}
                                  disabled={updating[doc.id]}
                                  title="Save price"
                                >
                                  {updating[doc.id] ? (
                                    <i className="bi bi-hourglass-split"></i>
                                  ) : (
                                    <i className="bi bi-check"></i>
                                  )}
                                </button>
                                <button
                                  className="price-btn cancel-btn"
                                  onClick={() => handlePriceCancel(doc.id)}
                                  disabled={updating[doc.id]}
                                  title="Cancel editing"
                                >
                                  <i className="bi bi-x"></i>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="price-display-group">
                              <div className="price-display">
                                <span className="price-value">{formatPrice(doc.price)}</span>
                              </div>
                              <button
                                className="price-btn edit-btn"
                                onClick={() => handlePriceEdit(doc.id, doc.price)}
                                title="Edit price"
                              >
                                <i className="bi bi-pencil"></i>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="document-footer">
                        <div className="document-meta">
                          <span className="meta-item">
                            <i className="bi bi-calendar"></i>
                            Created: {new Date(doc.created_at || Date.now()).toLocaleDateString()}
                          </span>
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
    </div>
  );
};

export default AdminDocuments;