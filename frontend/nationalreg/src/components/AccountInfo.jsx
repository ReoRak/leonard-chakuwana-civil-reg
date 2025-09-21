import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import fetchInstance from '../utils/fetchInstance';
import Spinner from './Spinner';
import { toast } from 'react-toastify';

const AccountInfo = () => {
  const { user, token, login } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({
    username: user?.username || '',
    email: user?.email || '',
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const data = new FormData();
      Object.entries(form).forEach(([k,v]) => data.append(k, v));
      if (avatarFile) data.append('avatar', avatarFile);
      if (removeAvatar) data.append('remove_avatar', 'true');
      const res = await fetchInstance('accounts/me/', { method: 'PATCH', body: data }, token);
      // Response is already checked for ok status in fetchInstance
      const updated = await res.json();
      setSuccess('Account updated!');
      setEditMode(false);
      login(updated, token); // update context
      toast.success('Account updated!');
    } catch (err) {
      console.error('Error updating account:', err);
      setError(err.message || 'Update failed');
      toast.error(err.message || 'Update failed');
    }
    setLoading(false);
  };

  // Helper for avatar initials
  const getInitials = (name) => {
    if (!name) return '';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2);
  };

  return (
    <div style={{background:'#fff',borderRadius:'1rem',boxShadow:'0 2px 8px rgba(0,0,0,0.08)',padding:'2rem',width:'100%',maxWidth:'600px',margin:'0 auto'}}>
      <div style={{display:'flex',alignItems:'center',gap:'1rem',marginBottom:'1.5rem',justifyContent:'center'}}>
        {user?.avatar_url ? (
          <img
            src={`${user.avatar_url}${user.avatar_url.includes('?') ? '&' : '?'}cb=${Date.now()}`}
            alt="avatar"
            style={{width:56,height:56,borderRadius:'50%',objectFit:'cover',border:'1px solid #eee'}}
            onError={e => { e.currentTarget.style.display = 'none'; }}
          />
        ) : (
          <div style={{width:56,height:56,borderRadius:'50%',background:'#6366f1',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontWeight:700}}>
            {getInitials(form.username || user?.username) || 'U'}
          </div>
        )}
        <h5 style={{fontWeight:600,fontSize:22,margin:0}}><i className="bi bi-person"></i> Account Info</h5>
      </div>
      {error && <div className="alert alert-danger py-1" style={{textAlign:'center'}}>{error}</div>}
      {success && <div className="alert alert-success py-1" style={{textAlign:'center'}}>{success}</div>}
      {!editMode ? (
        <div style={{textAlign:'center'}}>
          <p><b>Username:</b> {form.username}</p>
          <p><b>Email:</b> {form.email}</p>
          <p><b>First Name:</b> {form.first_name}</p>
          <p><b>Last Name:</b> {form.last_name}</p>
          <button className="btn btn-outline-primary btn-sm" onClick={() => setEditMode(true)}>Edit</button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{textAlign:'center'}}>
          <div className="mb-2" style={{textAlign:'left'}}>
            <label>Username</label>
            <input className="form-control" name="username" value={form.username} onChange={handleChange} required />
          </div>
          <div className="mb-2" style={{textAlign:'left'}}>
            <label>Email</label>
            <input className="form-control" name="email" value={form.email} onChange={handleChange} required type="email" />
          </div>
          <div className="mb-2" style={{textAlign:'left'}}>
            <label>First Name</label>
            <input className="form-control" name="first_name" value={form.first_name} onChange={handleChange} />
          </div>
          <div className="mb-2" style={{textAlign:'left'}}>
            <label>Last Name</label>
            <input className="form-control" name="last_name" value={form.last_name} onChange={handleChange} />
          </div>
          <div className="mb-2" style={{textAlign:'left'}}>
            <label>Profile Picture</label>
            <input className="form-control" type="file" accept="image/*" onChange={(e) => { setAvatarFile(e.target.files?.[0] || null); setRemoveAvatar(false); }} />
            <div className="form-check mt-2">
              <input className="form-check-input" type="checkbox" id="removeAvatar" checked={removeAvatar} onChange={(e) => { setRemoveAvatar(e.target.checked); if (e.target.checked) setAvatarFile(null); }} />
              <label className="form-check-label" htmlFor="removeAvatar">Remove current picture (use avatar)</label>
            </div>
          </div>
          <button className="btn btn-primary btn-sm mt-2" type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save'}</button>
          <button className="btn btn-secondary btn-sm mt-2 ms-2" type="button" onClick={() => setEditMode(false)}>Cancel</button>
          
          {loading && (
            <div className="mt-3">
              <Spinner size={24} text="Updating your profile..." />
            </div>
          )}
        </form>
      )}
    </div>
  );
};

export default AccountInfo;
