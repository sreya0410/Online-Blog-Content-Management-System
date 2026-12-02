import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="main-content" style={{ maxWidth: '640px', textAlign: 'center', paddingTop: '4rem' }}>
      <div className="card" style={{ padding: '3rem 2rem' }}>
        <span className="badge badge-coral" style={{ marginBottom: '1rem' }}>404 • Page Not Found</span>
        <h1 className="page-title" style={{ marginBottom: '0.75rem' }}>
          Oops! That page doesn&apos;t exist.
        </h1>
        <p className="page-subtitle" style={{ marginBottom: '2rem' }}>
          The link you followed may be broken, or the story may have been moved.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-primary">
            Back to Home
          </Link>
          <Link to="/search" className="btn btn-outline">
            Search Articles
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
