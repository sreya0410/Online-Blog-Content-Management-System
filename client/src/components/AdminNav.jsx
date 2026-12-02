import React from 'react';
import { NavLink } from 'react-router-dom';

const AdminNav = () => {
  const linkStyle = ({ isActive }) => ({
    padding: '0.62rem 1.2rem',
    borderRadius: 'var(--radius-full)',
    fontSize: '0.88rem',
    fontWeight: 700,
    textDecoration: 'none',
    transition: 'var(--transition)',
    background: isActive ? 'var(--gradient-violet-coral)' : '#ffffff',
    color: isActive ? '#ffffff' : 'var(--text-secondary)',
    border: '1px solid',
    borderColor: isActive ? 'transparent' : 'var(--border-color)',
    boxShadow: isActive ? '0 4px 12px rgba(109, 40, 217, 0.25)' : 'var(--shadow-sm)',
    display: 'inline-flex',
    alignItems: 'center',
    whiteSpace: 'nowrap',
  });

  return (
    <div style={styles.navBar}>
      <NavLink to="/admin" end style={linkStyle}>
        Overview &amp; Analytics
      </NavLink>
      <NavLink to="/admin/users" style={linkStyle}>
        Users
      </NavLink>
      <NavLink to="/admin/posts" style={linkStyle}>
        All Stories
      </NavLink>
      <NavLink to="/admin/comments" style={linkStyle}>
        Comments
      </NavLink>
      <NavLink to="/admin/categories" style={linkStyle}>
        Categories
      </NavLink>
    </div>
  );
};

const styles = {
  navBar: {
    display: 'flex',
    gap: '0.75rem',
    overflowX: 'auto',
    marginBottom: '2rem',
    padding: '0.25rem 0 0.5rem',
  },
};

export default AdminNav;
