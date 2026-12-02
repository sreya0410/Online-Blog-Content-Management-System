import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import * as authService from '../services/authService';

const ResetPasswordPage = () => {
  const { token } = useParams();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!password || !confirmPassword) {
      setError('Please enter and confirm your new password.');
      return;
    }

    if (password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.resetPassword(token, password);
      if (res.success) {
        setMessage(res.message);
        setPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      setError(err.message || 'Password reset link is invalid or has expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-content" style={styles.container}>
      <div className="card" style={styles.authCard}>
        <div style={styles.accentBar} />
        <div style={{ padding: '2.25rem' }}>
          <div style={styles.header}>
            <span className="badge badge-primary" style={{ marginBottom: '0.75rem' }}>
              Secure Password Update
            </span>
            <h1 style={styles.title} className="font-editorial">Create New Password</h1>
            <p style={styles.subtitle}>
              Enter your new password below to regain access to your account.
            </p>
          </div>

          {message && (
            <div className="alert alert-success" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.75rem' }}>
              <span>{message}</span>
              <Link to="/login" className="btn btn-gradient btn-sm">
                Proceed to Log In →
              </Link>
            </div>
          )}

          {error && (
            <div className="alert alert-error" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem' }}>
              <span>{error}</span>
              <Link to="/forgot-password" style={{ color: '#9f1239', fontWeight: 700, textDecoration: 'underline', fontSize: '0.85rem' }}>
                Request a new reset link
              </Link>
            </div>
          )}

          {!message && (
            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label className="form-label">New Password * (min 6 characters)</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Confirm New Password *</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="form-input"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-gradient"
                style={{ width: '100%', marginTop: '0.5rem', padding: '0.85rem' }}
              >
                {loading ? 'Resetting Password...' : 'Reset Password'}
              </button>
            </form>
          )}

          <div style={styles.footer}>
            <p>
              <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: 700 }}>
                ← Back to Log In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '72vh',
  },
  authCard: {
    maxWidth: '460px',
    width: '100%',
    padding: 0,
    overflow: 'hidden',
    borderRadius: 'var(--radius-xl)',
    boxShadow: 'var(--shadow-lg)',
  },
  accentBar: {
    height: '5px',
    background: 'var(--gradient-brand)',
  },
  header: {
    textAlign: 'center',
    marginBottom: '1.75rem',
  },
  title: {
    fontSize: '1.85rem',
    fontWeight: 800,
    color: 'var(--text-main)',
    marginBottom: '0.4rem',
  },
  subtitle: {
    fontSize: '0.94rem',
    color: 'var(--text-muted)',
  },
  footer: {
    textAlign: 'center',
    marginTop: '1.5rem',
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
  },
};

export default ResetPasswordPage;
