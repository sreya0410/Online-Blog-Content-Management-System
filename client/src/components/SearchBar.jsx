import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const SearchBar = ({ initialQuery = '', onSearch = null, placeholder = 'Search stories, topics, or keywords...' }) => {
  const [query, setQuery] = useState(initialQuery);
  const navigate = useNavigate();

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(query.trim());
    } else {
      if (query.trim()) {
        navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <span style={styles.icon} aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      </span>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        style={styles.input}
      />
      <button type="submit" className="btn btn-gradient" style={styles.button}>
        Search
      </button>
    </form>
  );
};

const styles = {
  form: {
    display: 'flex',
    alignItems: 'center',
    position: 'relative',
    maxWidth: '620px',
    width: '100%',
    backgroundColor: 'var(--bg-surface)',
    borderRadius: 'var(--radius-full)',
    boxShadow: 'var(--shadow-md)',
    border: '1.5px solid var(--border-color)',
    padding: '0.35rem 0.4rem 0.35rem 1.1rem',
    transition: 'var(--transition)',
  },
  icon: {
    display: 'inline-flex',
    alignItems: 'center',
    color: 'var(--color-primary)',
    marginRight: '0.6rem',
    flexShrink: 0,
  },
  input: {
    flex: 1,
    minWidth: 0,
    border: 'none',
    outline: 'none',
    fontSize: '0.95rem',
    backgroundColor: 'transparent',
    color: 'var(--text-main)',
  },
  button: {
    borderRadius: 'var(--radius-full)',
    padding: '0.58rem 1.35rem',
    flexShrink: 0,
  },
};

export default SearchBar;
