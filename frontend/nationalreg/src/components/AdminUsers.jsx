import React, { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import NavButtons from './NavButtons';
import Spinner from './Spinner';
import './AdminUsers.css';

const AdminUsers = () => {
  const { token } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const fetchUsers = async (pageArg) => {
    setLoading(true);
    setError('');
    try {
      const currentPage = typeof pageArg === 'number' ? pageArg : page;
      const res = await apiFetch(`accounts/users/?page=${currentPage}`, {}, token);
      if (!res.ok) throw new Error('Failed to fetch users');
      const data = await res.json();
      if (Array.isArray(data)) {
        setUsers(data);
        setHasNext(false); setHasPrev(false); setTotalCount(data.length);
      } else {
        setUsers(Array.isArray(data.results) ? data.results : []);
        setHasNext(Boolean(data.next));
        setHasPrev(Boolean(data.previous));
        setTotalCount(Number.isFinite(data.count) ? data.count : 0);
      }
    } catch (e) {
      setError('Could not load users.');
    }
    setLoading(false);
  };

  useEffect(() => { fetchUsers(1); setPage(1); }, [token]);
  useEffect(() => { if (page) fetchUsers(page); }, [page]);

  // Auto-refresh user list so admin sees avatar changes/removals promptly
  useEffect(() => {
    const interval = setInterval(() => {
      fetchUsers();
    }, 30000); // 30 seconds
    return () => clearInterval(interval);
  }, [token]);

  const handleEdit = (user) => {
    setEditingId(user.id);
    setEditData({
      username: user.username || '',
      email: user.email || '',
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      phone: user.phone || '',
      role: user.role || 'USER',
    });
  };

  const handleSave = async () => {
    try {
      const res = await apiFetch(`accounts/users/${editingId}/`, {
        method: 'PATCH',
        body: JSON.stringify(editData),
      }, token);
      if (res.ok) {
        setSuccess('User updated successfully!');
      setEditingId(null);
        setEditData({});
        fetchUsers(page);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        const data = await res.json();
        setError(data.detail || 'Failed to update user');
        setTimeout(() => setError(''), 5000);
      }
    } catch (e) {
      setError('Failed to update user');
      setTimeout(() => setError(''), 5000);
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      const res = await apiFetch(`accounts/users/${userId}/`, {
        method: 'DELETE',
      }, token);
      if (res.ok) {
        setSuccess('User deleted successfully!');
        fetchUsers(page);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError('Failed to delete user');
        setTimeout(() => setError(''), 5000);
      }
    } catch (e) {
      setError('Failed to delete user');
      setTimeout(() => setError(''), 5000);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditData({});
  };

  // Filter users based on search and role
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.last_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role?.toLowerCase() === roleFilter.toLowerCase();
    return matchesSearch && matchesRole;
  });

  const getInitials = (user) => {
    const first = user.first_name?.charAt(0) || '';
    const last = user.last_name?.charAt(0) || '';
    return (first + last).toUpperCase() || user.username?.charAt(0)?.toUpperCase() || 'U';
  };

  return (
    <div className="admin-users-container">
      <NavButtons />
      
      {/* Header Section */}
      <div className="admin-header">
        <div className="admin-header-content">
          <div className="admin-badge">
            <i className="bi bi-people"></i>
            <span>User Management</span>
          </div>
          <h1 className="admin-title">
            <span className="gradient-text">Manage Users</span>
          </h1>
          <p className="admin-subtitle">
            Oversee user accounts, roles, and permissions
          </p>
        </div>
        <div className="admin-stats">
          <div className="stat-item">
            <div className="stat-value">{totalCount}</div>
            <div className="stat-label">Total Users</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{users.filter(u => u.role === 'USER').length}</div>
            <div className="stat-label">Regular Users</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{users.filter(u => u.role === 'ADMIN').length}</div>
            <div className="stat-label">Administrators</div>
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
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
            <div className="filter-group">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Roles</option>
                <option value="user">Users</option>
                <option value="admin">Administrators</option>
              </select>
            </div>
            <button 
              className="refresh-btn"
              onClick={() => fetchUsers(page)}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise"></i>
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="admin-content">
        <div className="container">
          {loading ? (
            <Spinner text="Loading users..." />
          ) : error ? (
            <div className="error-state">
              <i className="bi bi-exclamation-triangle"></i>
              <h4>Error Loading Users</h4>
              <p>{error}</p>
              <button className="btn btn-primary" onClick={() => fetchUsers(page)}>
                Try Again
              </button>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="empty-state">
              <i className="bi bi-person-x"></i>
              <h4>No Users Found</h4>
              <p>No users match your current filters.</p>
            </div>
          ) : (
            <div className="users-grid">
              {filteredUsers.map((user, index) => (
                <div key={user.id} className="user-card" style={{ animationDelay: `${index * 0.1}s` }}>
                  <div className="user-header">
                    <div className="user-avatar">
                      {user.avatar_url ? (
                        <img 
                          src={`${user.avatar_url}?cb=${new Date().getTime()}`} 
                          alt="Avatar" 
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div 
                        className="avatar-fallback" 
                        style={{ display: user.avatar_url ? 'none' : 'flex' }}
                      >
                        {getInitials(user)}
                      </div>
                    </div>
                    <div className="user-info">
                      <h3 className="user-name">
                        {user.first_name && user.last_name 
                          ? `${user.first_name} ${user.last_name}`
                          : user.username
                        }
                      </h3>
                      <p className="user-username">@{user.username}</p>
                      <span className={`role-badge ${user.role?.toLowerCase()}`}>
                        {user.role === 'ADMIN' ? 'Administrator' : 'User'}
                      </span>
                    </div>
                  </div>

                  <div className="user-content">
                    <div className="user-details">
                      <div className="detail-item">
                        <i className="bi bi-envelope"></i>
                        <span>{user.email || 'No email'}</span>
                      </div>
                      <div className="detail-item">
                        <i className="bi bi-telephone"></i>
                        <span>{user.phone || 'No phone'}</span>
                      </div>
                      <div className="detail-item">
                        <i className="bi bi-calendar"></i>
                        <span>ID: {user.id}</span>
                      </div>
                    </div>

                    {editingId === user.id ? (
                      <div className="edit-form">
                        <div className="form-group">
                          <label>First Name</label>
                          <input
                            type="text"
                            value={editData.first_name}
                            onChange={(e) => setEditData({...editData, first_name: e.target.value})}
                            className="form-input"
                          />
                        </div>
                        <div className="form-group">
                          <label>Last Name</label>
                          <input
                            type="text"
                            value={editData.last_name}
                            onChange={(e) => setEditData({...editData, last_name: e.target.value})}
                            className="form-input"
                          />
                        </div>
                        <div className="form-group">
                          <label>Email</label>
                          <input
                            type="email"
                            value={editData.email}
                            onChange={(e) => setEditData({...editData, email: e.target.value})}
                            className="form-input"
                          />
                        </div>
                        <div className="form-group">
                          <label>Phone</label>
                          <input
                            type="text"
                            value={editData.phone}
                            onChange={(e) => setEditData({...editData, phone: e.target.value})}
                            className="form-input"
                          />
                        </div>
                        <div className="form-group">
                          <label>Role</label>
                          <select
                            value={editData.role}
                            onChange={(e) => setEditData({...editData, role: e.target.value})}
                            className="form-select"
                          >
                    <option value="USER">User</option>
                            <option value="ADMIN">Administrator</option>
                  </select>
                        </div>
                      </div>
                    ) : (
                      <div className="user-actions">
                        <button 
                          className="action-btn edit-btn"
                          onClick={() => handleEdit(user)}
                        >
                          <i className="bi bi-pencil"></i>
                          Edit
                        </button>
                        <button 
                          className="action-btn delete-btn"
                          onClick={() => handleDelete(user.id)}
                        >
                          <i className="bi bi-trash"></i>
                          Delete
                        </button>
                      </div>
                    )}
                  </div>

                  {editingId === user.id && (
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
          {users.length > 0 && (
            <div className="pagination-section">
              <div className="pagination-info">
                Showing {filteredUsers.length} of {totalCount} users
              </div>
              <div className="pagination-controls">
                <button 
                  className="pagination-btn" 
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={!hasPrev || loading}
                >
                  <i className="bi bi-chevron-left"></i> Previous
                </button>
                <span className="page-info">Page {page}</span>
                <button 
                  className="pagination-btn" 
                  onClick={() => setPage(p => p + 1)}
                  disabled={!hasNext || loading}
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

export default AdminUsers;
