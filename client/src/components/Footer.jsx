import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Footer = () => {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <footer style={styles.footer}>
      <div style={styles.topAccent} />
      <div style={styles.container}>
        <div style={styles.brandCol}>
          <div style={styles.logo}>
            <span style={styles.logoMark}>B</span>
            <span>BlogSpace</span>
          </div>
          <p style={styles.tagline}>
            An Online Blog Content Management System built with MongoDB, Express, React, and Node.js.
          </p>
        </div>

        <div style={styles.linksCol}>
          <h4 style={styles.heading}>Discover</h4>
          <Link to="/" className="footer-link">Home Magazine</Link>
          <Link to="/search" className="footer-link">Search Articles</Link>
          <Link to="/create-post" className="footer-link">Publish a Story</Link>
        </div>

        <div style={styles.linksCol}>
          <h4 style={styles.heading}>Account</h4>
          {isAuthenticated ? (
            <>
              <Link to="/my-posts" className="footer-link">My Stories</Link>
              <Link to="/profile" className="footer-link">Author Profile</Link>
              {isAdmin && (
                <Link to="/admin" className="footer-link">Admin Dashboard</Link>
              )}
            </>
          ) : (
            <>
              <Link to="/login" className="footer-link">Log In</Link>
              <Link to="/register" className="footer-link">Create Account</Link>
              <Link to="/forgot-password" className="footer-link">Forgot Password</Link>
            </>
          )}
        </div>
      </div>

      <div style={styles.bottomBar}>
        <p>© {new Date().getFullYear()} BlogSpace — Online Blog CMS.</p>
      </div>
    </footer>
  );
};

const styles = {
  footer: {
    backgroundColor: 'var(--bg-dark)',
    color: '#e2e8f0',
    marginTop: 'auto',
    position: 'relative',
  },
  topAccent: {
    height: '4px',
    width: '100%',
    background: 'var(--gradient-brand)',
  },
  container: {
    maxWidth: '1240px',
    margin: '0 auto',
    padding: '3.25rem 1.5rem 2.5rem',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '2.5rem',
  },
  brandCol: {
    maxWidth: '380px',
  },
  logo: {
    fontFamily: "'Fraunces', Georgia, serif",
    fontSize: '1.35rem',
    fontWeight: 800,
    color: '#ffffff',
    marginBottom: '0.85rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
  },
  logoMark: {
    width: '30px',
    height: '30px',
    borderRadius: '8px',
    background: 'var(--gradient-violet-coral)',
    color: '#ffffff',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1rem',
    fontWeight: 800,
  },
  tagline: {
    fontSize: '0.92rem',
    color: '#a89ec0',
    lineHeight: 1.65,
  },
  linksCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.7rem',
  },
  heading: {
    fontSize: '0.85rem',
    fontWeight: 800,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: '#f9a8d4',
    marginBottom: '0.25rem',
  },
  bottomBar: {
    maxWidth: '1240px',
    margin: '0 auto',
    padding: '1.35rem 1.5rem',
    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
    textAlign: 'center',
    fontSize: '0.85rem',
    color: '#968ca5',
  },
};

export default Footer;
