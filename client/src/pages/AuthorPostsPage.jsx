import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import * as postService from '../services/postService';
import BlogCard from '../components/BlogCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { getAvatarUrl } from '../utils/avatar';

const AuthorPostsPage = () => {
  const { authorId } = useParams();
  const [posts, setPosts] = useState([]);
  const [authorInfo, setAuthorInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAuthorPosts = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await postService.getPostsByAuthor(authorId);
        if (res.success) {
          setPosts(res.data);
          if (res.data.length > 0 && res.data[0].author) {
            setAuthorInfo(res.data[0].author);
          }
        }
      } catch (err) {
        setError(err.message || 'Failed to load author stories.');
      } finally {
        setLoading(false);
      }
    };

    fetchAuthorPosts();
  }, [authorId]);

  return (
    <div>
      {/* Author Spotlight Header */}
      <section style={styles.hero}>
        <div style={styles.heroInner}>
          <Link to="/" style={styles.backLink}>
            ← Back to Magazine Home
          </Link>
          <div style={styles.authorBox}>
            <img
              src={getAvatarUrl(authorInfo?.profile?.avatarUrl, authorInfo?.name || 'Author')}
              alt={authorInfo?.name || 'Author'}
              style={styles.avatar}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = getAvatarUrl('', authorInfo?.name || 'Author');
              }}
            />
            <div>
              <span className="badge badge-primary" style={{ marginBottom: '0.45rem' }}>
                Featured Contributor
              </span>
              <h1 className="page-title">{authorInfo?.name || 'Author Showcase'}</h1>
              <p className="page-subtitle">
                {authorInfo?.profile?.bio || 'Browse published articles written by this contributor.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="main-content">
        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <LoadingSpinner message="Loading author stories..." />
        ) : posts.length === 0 ? (
          <div className="empty-state">
            <h3>No Published Stories</h3>
            <p>This author hasn&apos;t published any public articles yet.</p>
          </div>
        ) : (
          <div className="grid-cards">
            {posts.map((post) => (
              <BlogCard key={post._id} post={post} />
            ))}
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
    padding: '2.75rem 1.5rem',
  },
  heroInner: {
    maxWidth: '1240px',
    margin: '0 auto',
  },
  backLink: {
    color: 'var(--color-primary)',
    fontWeight: 700,
    fontSize: '0.9rem',
    display: 'inline-block',
    marginBottom: '1.25rem',
  },
  authorBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
    flexWrap: 'wrap',
  },
  avatar: {
    width: '86px',
    height: '86px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '4px solid #ffffff',
    boxShadow: 'var(--shadow-md)',
  },
};

export default AuthorPostsPage;
