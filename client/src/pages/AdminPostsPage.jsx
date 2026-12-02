import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as adminService from '../services/adminService';
import * as postService from '../services/postService';
import AdminNav from '../components/AdminNav';
import LoadingSpinner from '../components/LoadingSpinner';
import { getCategoryVisual } from '../utils/media';
import { getFallbackCoverUrl } from '../utils/avatar';

const AdminPostsPage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const res = await adminService.getAllAdminPosts(params);
      if (res.success) {
        setPosts(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [statusFilter]);

  const handleDeletePost = async (postId, title) => {
    if (!window.confirm(`Are you sure you want to remove the post "${title}"?`)) return;

    setMessage('');
    setError('');
    try {
      const res = await postService.deletePost(postId);
      if (res.success) {
        setMessage('Post and associated comments removed successfully');
        setPosts(posts.filter((p) => p._id !== postId));
      }
    } catch (err) {
      setError(err.message || 'Failed to delete post');
    }
  };

  return (
    <div className="main-content">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span style={styles.eyebrow}>CONTENT MODERATION</span>
          <h1 className="page-title">Story Governance</h1>
          <p className="page-subtitle">Inspect, moderate, edit, or delete any published or draft story across the platform.</p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="form-select"
          style={{ width: '190px' }}
        >
          <option value="">All Statuses</option>
          <option value="published">Published Only</option>
          <option value="draft">Drafts Only</option>
        </select>
      </div>

      <AdminNav />

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={{ padding: 0, overflow: 'hidden', borderRadius: 'var(--radius-xl)' }}>
        {loading ? (
          <LoadingSpinner message="Loading posts..." />
        ) : posts.length === 0 ? (
          <div className="empty-state" style={{ border: 'none' }}>
            <h3>No Posts Found</h3>
            <p>No stories matching the chosen filter are currently in the system.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.thRow}>
                  <th style={styles.th}>Story</th>
                  <th style={styles.th}>Author</th>
                  <th style={styles.th}>Category</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Date</th>
                  <th style={{ ...styles.th, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => {
                  const dateStr = post.createdAt ? new Date(post.createdAt).toLocaleDateString() : '';
                  const catVisual = getCategoryVisual(post.category?.name);
                  return (
                    <tr key={post._id} style={styles.tr}>
                      <td style={{ ...styles.td, minWidth: '250px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <img
                            src={post.coverImageUrl || catVisual.image}
                            alt=""
                            style={styles.thumb}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = getFallbackCoverUrl(post.category?.name);
                            }}
                          />
                          <Link to={`/posts/${post._id}`} style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                            {post.title}
                          </Link>
                        </div>
                      </td>
                      <td style={styles.td}>{post.author?.name || 'Unknown'}</td>
                      <td style={styles.td}>
                        <span
                          className="badge"
                          style={{ backgroundColor: catVisual.softBg, color: catVisual.accent }}
                        >
                          {post.category?.name || 'General'}
                        </span>
                      </td>
                      <td style={styles.td}>
                        <span className={`badge ${post.status === 'published' ? 'badge-published' : 'badge-draft'}`}>
                          {post.status}
                        </span>
                      </td>
                      <td style={styles.td}>{dateStr}</td>
                      <td style={{ ...styles.td, textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                          <Link to={`/posts/${post._id}`} className="btn btn-outline btn-sm">
                            View
                          </Link>
                          <Link to={`/edit-post/${post._id}`} className="btn btn-primary btn-sm">
                            Edit
                          </Link>
                          <button
                            onClick={() => handleDeletePost(post._id, post.title)}
                            className="btn btn-danger btn-sm"
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  eyebrow: {
    display: 'block',
    fontSize: '0.72rem',
    fontWeight: 800,
    letterSpacing: '0.1em',
    color: 'var(--color-coral)',
    marginBottom: '0.2rem',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
    fontSize: '0.9rem',
  },
  thRow: {
    backgroundColor: 'var(--bg-cream-alt)',
    borderBottom: '1px solid var(--border-color)',
  },
  th: {
    padding: '0.9rem 1.25rem',
    fontWeight: 800,
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
    fontSize: '0.74rem',
    letterSpacing: '0.06em',
  },
  tr: {
    borderBottom: '1px solid var(--border-color)',
  },
  td: {
    padding: '0.95rem 1.25rem',
    verticalAlign: 'middle',
  },
  thumb: {
    width: '54px',
    height: '40px',
    borderRadius: 'var(--radius-sm)',
    objectFit: 'cover',
    flexShrink: 0,
  },
};

export default AdminPostsPage;
