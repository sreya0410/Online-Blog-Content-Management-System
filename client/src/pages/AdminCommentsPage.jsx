import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as adminService from '../services/adminService';
import * as commentService from '../services/commentService';
import AdminNav from '../components/AdminNav';
import LoadingSpinner from '../components/LoadingSpinner';
import { getAvatarUrl } from '../utils/avatar';

const AdminCommentsPage = () => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchComments = async () => {
    setLoading(true);
    try {
      const res = await adminService.getAllAdminComments({ limit: 50 });
      if (res.success) {
        setComments(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load comments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, []);

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Are you sure you want to moderate and delete this comment?')) return;

    setMessage('');
    setError('');
    try {
      const res = await commentService.deleteComment(commentId);
      if (res.success) {
        setMessage('Inappropriate comment successfully removed');
        setComments(comments.filter((c) => c._id !== commentId));
      }
    } catch (err) {
      setError(err.message || 'Failed to delete comment');
    }
  };

  return (
    <div className="main-content">
      <div className="page-header">
        <h1 className="page-title">Comment Moderation Queue</h1>
        <p className="page-subtitle">Inspect user comments across all articles and remove inappropriate or abusive remarks.</p>
      </div>

      <AdminNav />

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <LoadingSpinner message="Loading comments..." />
        ) : comments.length === 0 ? (
          <div className="empty-state">
            <h3>No Comments on Record</h3>
            <p>The comment queue is clear.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.thRow}>
                  <th style={styles.th}>Comment</th>
                  <th style={styles.th}>Author</th>
                  <th style={styles.th}>Story</th>
                  <th style={styles.th}>Date</th>
                  <th style={{ ...styles.th, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {comments.map((comment) => {
                  const dateStr = comment.createdAt ? new Date(comment.createdAt).toLocaleDateString() : '';
                  return (
                    <tr key={comment._id} style={styles.tr}>
                      <td style={{ ...styles.td, maxWidth: '320px' }}>
                        <p style={{ margin: 0, color: 'var(--text-main)', lineHeight: 1.4 }}>{comment.text}</p>
                      </td>
                      <td style={styles.td}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <img
                            src={getAvatarUrl(comment.user?.profile?.avatarUrl, comment.user?.name)}
                            alt={comment.user?.name || 'User'}
                            style={styles.avatar}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = getAvatarUrl('', comment.user?.name);
                            }}
                          />
                          <span>{comment.user?.name || 'Anonymous'}</span>
                        </div>
                      </td>
                      <td style={{ ...styles.td, maxWidth: '200px' }}>
                        {comment.post ? (
                          <Link to={`/posts/${comment.post._id}`} style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                            {comment.post.title || 'View Post'}
                          </Link>
                        ) : (
                          <span style={{ color: 'var(--text-light)' }}>(Deleted Post)</span>
                        )}
                      </td>
                      <td style={styles.td}>{dateStr}</td>
                      <td style={{ ...styles.td, textAlign: 'right' }}>
                        <button
                          onClick={() => handleDeleteComment(comment._id)}
                          className="btn btn-danger btn-sm"
                        >
                          Remove
                        </button>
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
    padding: '0.85rem 1.25rem',
    fontWeight: 700,
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
    fontSize: '0.75rem',
    letterSpacing: '0.05em',
  },
  tr: {
    borderBottom: '1px solid var(--border-color)',
  },
  td: {
    padding: '1rem 1.25rem',
    verticalAlign: 'middle',
  },
  avatar: {
    width: '28px',
    height: '28px',
    borderRadius: 'var(--radius-full)',
    objectFit: 'cover',
  },
};

export default AdminCommentsPage;
