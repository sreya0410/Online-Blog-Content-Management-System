import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AUTH_SHOWCASE_IMAGE } from '../utils/media';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectPath = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please provide both email and password.');
      return;
    }

    setLoading(true);
    try {
      await login(trimmedEmail, password);
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-content">
      <div className="auth-split-layout">
        {/* Left Editorial Showcase Panel */}
        <div className="auth-split-visual" style={styles.visualPanel}>
          <img src={AUTH_SHOWCASE_IMAGE} alt="Writers collaborating" style={styles.visualBg} />
          <div style={styles.visualOverlay} />
          <div style={styles.visualContent}>
            <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#fff', alignSelf: 'flex-start' }}>
              BlogSpace
            </span>
            <h2 style={styles.visualTitle} className="font-editorial">
              Your Voice Belongs Here.
            </h2>
            <p style={styles.visualText}>
              Sign in to draft new articles, manage your published stories, and join conversations across technology, food, travel, and culture.
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div style={styles.formPanel}>
          <div style={styles.header}>
            <h1 style={styles.title} className="font-editorial">Welcome Back</h1>
            <p style={styles.subtitle}>Sign in to continue writing and reading.</p>
          </div>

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

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="form-label">Password</label>
                <Link
                  to="/forgot-password"
                  style={{ fontSize: '0.84rem', color: 'var(--color-primary)', fontWeight: 700 }}
                >
                  Forgot Password?
                </Link>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="form-input"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-gradient"
              style={{ width: '100%', marginTop: '0.75rem', padding: '0.85rem' }}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div style={styles.footer}>
            <p>
              Don&apos;t have an account?{' '}
              <Link to="/register" style={{ color: 'var(--color-primary)', fontWeight: 700 }}>
                Create an account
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
    minHeight: '480px',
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
    background: 'linear-gradient(160deg, rgba(109, 40, 217, 0.78) 0%, rgba(190, 24, 93, 0.85) 100%)',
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
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 1.6,
  },
  formPanel: {
    padding: '2.75rem 2.5rem',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  header: {
    marginBottom: '1.75rem',
  },
  title: {
    fontSize: '1.9rem',
    fontWeight: 800,
    color: 'var(--text-main)',
    marginBottom: '0.35rem',
  },
  subtitle: {
    fontSize: '0.95rem',
    color: 'var(--text-muted)',
  },
  footer: {
    textAlign: 'center',
    marginTop: '1.5rem',
    fontSize: '0.92rem',
    color: 'var(--text-secondary)',
  },
};

export default LoginPage;
