import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAvatarUrl } from '../utils/avatar';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        {/* Brand Logo */}
        <Link to="/" style={styles.logo} onClick={() => setMobileMenuOpen(false)}>
          <span style={styles.logoMark}>B</span>
          <span>
            Blog<span style={styles.logoAccent}>Space</span>
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="navbar-desktop-links">
          <NavLink to="/" end className="nav-link">Home</NavLink>
          <NavLink to="/search" className="nav-link">Explore</NavLink>
          {isAuthenticated && (
            <NavLink to="/my-posts" className="nav-link">My Stories</NavLink>
          )}
          {isAdmin && (
            <Link to="/admin" style={styles.adminBadgeLink}>
              <span className="badge badge-admin">Admin Dashboard</span>
            </Link>
          )}
        </div>

        {/* Right Action Buttons */}
        <div style={styles.actions}>
          <div className="navbar-desktop-actions">
            {isAuthenticated ? (
              <div style={styles.userActions}>
                <Link to="/create-post" className="btn btn-gradient btn-sm">
                  Write Story
                </Link>
                <Link to="/profile" style={styles.profileChip} title="View Profile">
                  <img
                    src={getAvatarUrl(user?.profile?.avatarUrl, user?.name)}
                    alt={user?.name || 'Profile'}
                    style={styles.avatar}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = getAvatarUrl('', user?.name);
                    }}
                  />
                  <span style={styles.userName}>{user?.name?.split(' ')[0]}</span>
                </Link>
                <button onClick={handleLogout} className="btn btn-outline btn-sm">
                  Log Out
                </button>
              </div>
            ) : (
              <div style={styles.authButtons}>
                <Link to="/login" className="nav-link">
                  Log In
                </Link>
                <Link to="/register" className="btn btn-gradient btn-sm">
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="navbar-mobile-toggle"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="navbar-mobile-menu">
          <Link to="/" onClick={() => setMobileMenuOpen(false)} style={styles.mobileLink}>Home</Link>
          <Link to="/search" onClick={() => setMobileMenuOpen(false)} style={styles.mobileLink}>Explore & Search</Link>
          {isAuthenticated ? (
            <>
              <Link to="/create-post" onClick={() => setMobileMenuOpen(false)} style={styles.mobileLink}>Write a Story</Link>
              <Link to="/my-posts" onClick={() => setMobileMenuOpen(false)} style={styles.mobileLink}>My Stories</Link>
              <Link to="/profile" onClick={() => setMobileMenuOpen(false)} style={styles.mobileLink}>
                Profile ({user?.name?.split(' ')[0]})
              </Link>
              {isAdmin && (
                <Link to="/admin" onClick={() => setMobileMenuOpen(false)} style={styles.mobileLink}>
                  <span className="badge badge-admin">Admin Dashboard</span>
                </Link>
              )}
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                className="btn btn-danger btn-sm"
                style={{ width: '100%', marginTop: '0.5rem' }}
              >
                Log Out
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="btn btn-outline btn-sm">Log In</Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="btn btn-gradient btn-sm">Get Started</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

const styles = {
  nav: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    borderBottom: '1px solid var(--border-color)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    boxShadow: 'var(--shadow-sm)',
  },
  container: {
    maxWidth: '1240px',
    margin: '0 auto',
    padding: '0.85rem 1.5rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    fontFamily: "'Fraunces', Georgia, serif",
    fontSize: '1.45rem',
    fontWeight: 800,
    letterSpacing: '-0.02em',
    color: 'var(--text-main)',
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
  },
  logoMark: {
    width: '34px',
    height: '34px',
    borderRadius: '10px',
    background: 'var(--gradient-brand)',
    color: '#ffffff',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.1rem',
    fontWeight: 800,
    boxShadow: '0 4px 12px rgba(109, 40, 217, 0.28)',
  },
  logoAccent: {
    background: 'var(--gradient-violet-coral)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  adminBadgeLink: {
    display: 'flex',
    alignItems: 'center',
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  userActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.85rem',
  },
  authButtons: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  profileChip: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.25rem 0.7rem 0.25rem 0.3rem',
    borderRadius: 'var(--radius-full)',
    backgroundColor: 'var(--bg-subtle)',
    border: '1px solid var(--border-color)',
  },
  avatar: {
    width: '30px',
    height: '30px',
    borderRadius: 'var(--radius-full)',
    objectFit: 'cover',
  },
  userName: {
    fontSize: '0.875rem',
    fontWeight: 700,
    color: 'var(--text-main)',
  },
  mobileLink: {
    fontSize: '1rem',
    fontWeight: 600,
    color: 'var(--text-main)',
    padding: '0.25rem 0',
  },
};

export default Navbar;
