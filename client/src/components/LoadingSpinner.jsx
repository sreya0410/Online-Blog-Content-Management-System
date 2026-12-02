import React from 'react';

const LoadingSpinner = ({ message = 'Loading...' }) => {
  return (
    <div style={styles.wrapper} role="status" aria-live="polite">
      <div className="spinner" />
      <p style={styles.text}>{message}</p>
    </div>
  );
};

const styles = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '3.5rem 1rem',
    gap: '0.85rem',
    color: 'var(--text-muted)',
  },
  text: {
    fontSize: '0.95rem',
    fontWeight: 500,
  },
};

export default LoadingSpinner;
