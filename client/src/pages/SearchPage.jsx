import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import * as postService from '../services/postService';
import * as categoryService from '../services/categoryService';
import BlogCard from '../components/BlogCard';
import SearchBar from '../components/SearchBar';
import CategoryList from '../components/CategoryList';
import LoadingSpinner from '../components/LoadingSpinner';

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || '';
  const pageParam = parseInt(searchParams.get('page'), 10) || 1;

  const [searchTerm, setSearchTerm] = useState(queryParam);
  const [results, setResults] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    categoryService.getCategories().then((res) => {
      if (res.success) setCategories(res.data);
    }).catch(() => {});
  }, []);

  const executeSearch = async (term, page = 1) => {
    if (!term.trim()) {
      setError('Please enter a keyword to search.');
      return;
    }
    setError('');
    setLoading(true);
    setSearched(true);
    try {
      const res = await postService.getPosts({ search: term.trim(), page, limit: 6 });
      if (res.success) {
        setResults(res.data);
        setPagination(res.pagination || { total: res.data.length, page, pages: 1 });
      }
    } catch (err) {
      setError(err.message || 'Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (queryParam) {
      setSearchTerm(queryParam);
      executeSearch(queryParam, pageParam);
    }
  }, [queryParam, pageParam]);

  const handleSearchSubmit = (newTerm) => {
    if (!newTerm.trim()) {
      setError('Please enter a keyword to search.');
      return;
    }
    setSearchParams({ q: newTerm.trim(), page: '1' });
  };

  const handlePageChange = (newPage) => {
    setSearchParams({ q: searchTerm.trim(), page: String(newPage) });
  };

  return (
    <div>
      {/* Editorial Search Hero Band */}
      <section style={styles.hero}>
        <span style={styles.eyebrow}>ARCHIVE &amp; DISCOVERY</span>
        <h1 className="page-title" style={{ marginBottom: '0.5rem' }}>
          Explore Articles &amp; Ideas
        </h1>
        <p className="page-subtitle" style={{ maxWidth: '580px', margin: '0 auto 1.75rem' }}>
          Search across headlines, full-text essays, and curated magazine topics.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <SearchBar
            initialQuery={searchTerm}
            onSearch={handleSearchSubmit}
            placeholder="Type keywords, topics, or phrases..."
          />
        </div>
      </section>

      <div className="main-content">
        <div style={{ marginBottom: '2rem' }}>
          <CategoryList categories={categories} />
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <LoadingSpinner message="Searching stories..." />
        ) : searched ? (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }} className="font-editorial">
                Results for <span style={{ color: 'var(--color-primary)' }}>&ldquo;{searchTerm}&rdquo;</span>
              </h2>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem', fontWeight: 600 }}>
                {pagination.total} result(s) found
              </span>
            </div>

            {results.length === 0 ? (
              <div className="empty-state">
                <h3>No Articles Found</h3>
                <p>We couldn&apos;t find any published stories matching your keyword. Try a different search term.</p>
              </div>
            ) : (
              <>
                <div className="grid-cards">
                  {results.map((post) => (
                    <BlogCard key={post._id} post={post} />
                  ))}
                </div>

                {pagination.pages > 1 && (
                  <div style={styles.pagination}>
                    <button
                      disabled={pageParam <= 1}
                      onClick={() => handlePageChange(pageParam - 1)}
                      className="btn btn-outline btn-sm"
                    >
                      ← Previous
                    </button>
                    <span style={styles.pageInfo}>
                      Page {pageParam} of {pagination.pages}
                    </span>
                    <button
                      disabled={pageParam >= pagination.pages}
                      onClick={() => handlePageChange(pageParam + 1)}
                      className="btn btn-outline btn-sm"
                    >
                      Next →
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <div className="empty-state">
            <h3>Ready to Explore?</h3>
            <p>Type a keyword above or click any topic pill to browse published articles.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  hero: {
    background: 'var(--gradient-hero)',
    borderBottom: '1px solid var(--border-color)',
    padding: '3.25rem 1.5rem',
    textAlign: 'center',
  },
  eyebrow: {
    display: 'inline-block',
    fontSize: '0.72rem',
    fontWeight: 800,
    letterSpacing: '0.1em',
    color: 'var(--color-coral)',
    marginBottom: '0.35rem',
  },
  pagination: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '1.25rem',
    marginTop: '3rem',
  },
  pageInfo: {
    fontSize: '0.9rem',
    fontWeight: 700,
    color: 'var(--text-secondary)',
  },
};

export default SearchPage;
