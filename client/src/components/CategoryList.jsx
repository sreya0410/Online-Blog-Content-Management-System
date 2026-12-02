import React from 'react';
import { Link } from 'react-router-dom';

const CategoryList = ({ categories = [], activeCategoryId = null }) => {
  if (!categories || categories.length === 0) return null;

  return (
    <div style={styles.container}>
      <Link
        to="/"
        className={`category-pill ${!activeCategoryId ? 'category-pill-active' : ''}`}
        style={{
          ...styles.pill,
          backgroundColor: !activeCategoryId ? 'var(--color-primary)' : 'var(--bg-surface)',
          color: !activeCategoryId ? '#ffffff' : 'var(--text-secondary)',
          border: !activeCategoryId ? '1px solid var(--color-primary)' : '1px solid var(--border-color)',
        }}
      >
        All Topics
      </Link>
      {categories.map((cat) => {
        const isActive = activeCategoryId === cat._id;
        return (
          <Link
            key={cat._id}
            to={`/category/${cat._id}`}
            className={`category-pill ${isActive ? 'category-pill-active' : ''}`}
            style={{
              ...styles.pill,
              backgroundColor: isActive ? 'var(--color-primary)' : 'var(--bg-surface)',
              color: isActive ? '#ffffff' : 'var(--text-secondary)',
              border: isActive ? '1px solid var(--color-primary)' : '1px solid var(--border-color)',
            }}
          >
            {cat.name}
          </Link>
        );
      })}
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.65rem',
    overflowX: 'auto',
    padding: '0.5rem 0 1rem',
    scrollbarWidth: 'none',
  },
  pill: {
    padding: '0.45rem 1rem',
    borderRadius: 'var(--radius-full)',
    fontSize: '0.85rem',
    fontWeight: 600,
    textDecoration: 'none',
    whiteSpace: 'nowrap',
    transition: 'var(--transition)',
    boxShadow: 'var(--shadow-sm)',
  },
};

export default CategoryList;
