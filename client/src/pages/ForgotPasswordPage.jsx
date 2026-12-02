import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import * as authService from '../services/authService';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    const trimmedEmail = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!trimmedEmail) {
      setError('Please enter your registered email address.');
      return;
    }

    if (!emailRegex.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.forgotPassword(trimmedEmail);
      if (res.success) {
        setMessage(res.message);
        setEmail('');
      }
    } catch (err) {
      setError(err.message || 'Unable to process your request. Please try again later.');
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
              Account Recovery
            </span>
            <h1 style={styles.title} className="font-editorial">Forgot Password?</h1>
            <p style={styles.subtitle}>
              Enter your email address and we will send you a secure, time-limited link to reset your password.
            </p>
          </div>

          {message && <div className="alert alert-success">{message}</div>}
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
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
              {loading ? 'Sending Reset Link...' : 'Send Reset Link'}
            </button>
          </form>

          <div style={styles.footer}>
            <p>
              Remember your password?{' '}
              <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: 700 }}>
                Back to Log In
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
    lineHeight: 1.55,
  },
  footer: {
    textAlign: 'center',
    marginTop: '1.5rem',
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
  },
};

export default ForgotPasswordPage;
