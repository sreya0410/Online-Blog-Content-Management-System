import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HERO_EDITORIAL_IMAGE } from '../utils/media';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    bio: '',
    avatarUrl: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!trimmedName || !trimmedEmail || !formData.password) {
      setError('Please complete all required fields (Name, Email, Password).');
      return;
    }

    if (trimmedName.length > 50) {
      setError('Name cannot exceed 50 characters.');
      return;
    }

    if (!emailRegex.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must contain at least 6 characters.');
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

    setLoading(true);
    try {
      await register({
        ...formData,
        name: trimmedName,
        email: trimmedEmail,
        avatarUrl: formData.avatarUrl.trim(),
      });
      navigate('/');
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-content">
      <div className="auth-split-layout">
        {/* Left Editorial Panel */}
        <div className="auth-split-visual" style={styles.visualPanel}>
          <img src={HERO_EDITORIAL_IMAGE} alt="Creative writing desk" style={styles.visualBg} />
          <div style={styles.visualOverlay} />
          <div style={styles.visualContent}>
            <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#fff', alignSelf: 'flex-start' }}>
              Become an Author
            </span>
            <h2 style={styles.visualTitle} className="font-editorial">
              Share Stories That Spark Curiosity.
            </h2>
            <p style={styles.visualText}>
              Create your free author account to write drafts, publish visual articles, build a reader following, and participate in discussions.
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div style={styles.formPanel}>
          <div style={styles.header}>
            <h1 style={styles.title} className="font-editorial">Join Our Community</h1>
            <p style={styles.subtitle}>Create your author account in seconds.</p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Jane Doe"
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="name@example.com"
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password * (min 6 characters)</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Short Bio (Optional)</label>
              <input
                type="text"
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                placeholder="e.g. Software engineer and food enthusiast"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Avatar Image URL (Optional)</label>
              <input
                type="url"
                name="avatarUrl"
                value={formData.avatarUrl}
                onChange={handleChange}
                placeholder="https://images.unsplash.com/..."
                className="form-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-gradient"
              style={{ width: '100%', marginTop: '0.5rem', padding: '0.85rem' }}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div style={styles.footer}>
            <p>
              Already have an account?{' '}
              <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: 700 }}>
                Log in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  visualPanel: {
    position: 'relative',
    minHeight: '540px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-end',
    padding: '2.5rem',
    color: '#ffffff',
  },
  visualBg: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  visualOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(155deg, rgba(124, 58, 237, 0.82) 0%, rgba(244, 63, 94, 0.84) 55%, rgba(249, 115, 22, 0.8) 100%)',
  },
  visualContent: {
    position: 'relative',
    zIndex: 2,
    display: 'flex',
    flexDirection: 'column',
    gap: '0.9rem',
  },
  visualTitle: {
    fontSize: '2.1rem',
    fontWeight: 800,
    lineHeight: 1.2,
  },
  visualText: {
    fontSize: '0.96rem',
    color: 'rgba(255, 255, 255, 0.92)',
    lineHeight: 1.6,
  },
  formPanel: {
    padding: '2.5rem',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  header: {
    marginBottom: '1.5rem',
  },
  title: {
    fontSize: '1.85rem',
    fontWeight: 800,
    color: 'var(--text-main)',
    marginBottom: '0.35rem',
  },
  subtitle: {
    fontSize: '0.94rem',
    color: 'var(--text-muted)',
  },
  footer: {
    textAlign: 'center',
    marginTop: '1.25rem',
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
  },
};

export default RegisterPage;
