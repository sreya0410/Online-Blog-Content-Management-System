import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import * as authService from '../services/authService';
import { getAvatarUrl } from '../utils/avatar';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    bio: '',
    avatarUrl: '',
    password: '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        bio: user.profile?.bio || '',
        avatarUrl: user.profile?.avatarUrl || '',
        password: '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    const trimmedName = formData.name.trim();
    if (!trimmedName) {
      setError('Full name cannot be empty.');
      return;
    }
    if (trimmedName.length > 50) {
      setError('Name cannot exceed 50 characters.');
      return;
    }
    if (formData.bio.length > 300) {
      setError('Bio cannot exceed 300 characters.');
      return;
    }
    if (formData.avatarUrl.trim() && !/^https?:\/\/.+/i.test(formData.avatarUrl.trim())) {
      setError('Avatar URL must start with http:// or https://');
      return;
    }
    if (formData.password.trim() && formData.password.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      const updatePayload = {
        name: trimmedName,
        bio: formData.bio,
        avatarUrl: formData.avatarUrl.trim(),
      };

      if (formData.password.trim()) {
        updatePayload.password = formData.password;
      }

      const res = await authService.updateProfile(updatePayload);
      if (res.success) {
        updateUser(res.data);
        setMessage('Your profile has been successfully updated!');
        setFormData((prev) => ({ ...prev, password: '' }));
      }
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-content" style={{ maxWidth: '780px' }}>
      <div className="page-header">
        <span style={styles.eyebrow}>ACCOUNT SETTINGS</span>
        <h1 className="page-title">Author Profile</h1>
        <p className="page-subtitle">Manage your personal identity, biography, avatar, and password.</p>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={styles.profileCard}>
        {/* Colourful Gradient Cover Banner */}
        <div style={styles.coverBanner} />

        <div style={{ padding: '0 2rem 2rem' }}>
          {/* Overlapping Avatar Header */}
          <div style={styles.avatarSection}>
            <img
              src={getAvatarUrl(formData.avatarUrl, formData.name || user?.name)}
              alt={formData.name || 'Profile'}
              style={styles.avatarPreview}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = getAvatarUrl('', formData.name || user?.name);
              }}
            />
            <div style={{ paddingTop: '0.5rem' }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }} className="font-editorial">
                {user?.name}
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{user?.email}</p>
              <span className={`badge ${user?.role === 'admin' ? 'badge-admin' : 'badge-primary'}`} style={{ marginTop: '0.45rem' }}>
                {user?.role === 'admin' ? 'Administrator' : 'Author'}
              </span>
            </div>
          </div>

          {/* Update Form */}
          <form onSubmit={handleSubmit} noValidate>
            <div style={styles.grid2}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address (Read-only)</label>
                <input
                  type="email"
                  value={formData.email}
                  className="form-input"
                  disabled
                  style={{ backgroundColor: 'var(--bg-subtle)', cursor: 'not-allowed' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Author Bio</label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Tell your readers a bit about your background and passions..."
                className="form-textarea"
                rows={3}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Avatar Image URL</label>
              <input
                type="url"
                name="avatarUrl"
                value={formData.avatarUrl}
                onChange={handleChange}
                placeholder="https://images.unsplash.com/..."
                className="form-input"
              />
            </div>

            <div className="form-group" style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
              <label className="form-label">Change Password (leave blank to keep current)</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter new password (min 6 characters)"
                className="form-input"
              />
            </div>

            <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" disabled={loading} className="btn btn-gradient">
                {loading ? 'Saving Changes...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const styles = {
  eyebrow: {
    display: 'block',
    fontSize: '0.72rem',
    fontWeight: 800,
    letterSpacing: '0.1em',
    color: 'var(--color-coral)',
    marginBottom: '0.2rem',
  },
  profileCard: {
    padding: 0,
    overflow: 'hidden',
    borderRadius: 'var(--radius-xl)',
    boxShadow: 'var(--shadow-md)',
  },
  coverBanner: {
    height: '120px',
    background: 'var(--gradient-brand)',
  },
  avatarSection: {
    display: 'flex',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    gap: '1.25rem',
    marginTop: '-44px',
    marginBottom: '2rem',
    paddingBottom: '1.5rem',
    borderBottom: '1px solid var(--border-color)',
  },
  avatarPreview: {
    width: '96px',
    height: '96px',
    borderRadius: 'var(--radius-full)',
    objectFit: 'cover',
    border: '4px solid #ffffff',
    boxShadow: 'var(--shadow-md)',
    backgroundColor: '#ffffff',
  },
  grid2: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '1rem',
  },
};

export default ProfilePage;
