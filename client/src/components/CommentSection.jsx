import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import * as commentService from '../services/commentService';
import { getAvatarUrl } from '../utils/avatar';
import LoadingSpinner from './LoadingSpinner';

const CommentSection = ({ postId }) => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchComments = async () => {
    setLoading(true);
    try {
      const res = await commentService.getPostComments(postId);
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
    if (postId) {
      fetchComments();
    }
  }, [postId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!text.trim()) {
      setError('Please write a comment before posting.');
      return;
    }

    if (text.trim().length > 1000) {
      setError('Comment cannot exceed 1000 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await commentService.addComment(postId, text.trim());
      if (res.success) {
        setText('');
        setComments([res.data, ...comments]);
        setSuccess('Comment posted successfully!');
      }
    } catch (err) {
      setError(err.message || 'Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;
    setError('');
    setSuccess('');
    try {
      const res = await commentService.deleteComment(commentId);
      if (res.success) {
        setComments(comments.filter((c) => c._id !== commentId));
        setSuccess('Comment deleted successfully.');
      }
    } catch (err) {
      setError(err.message || 'Failed to delete comment');
    }
  };

  return (
    <section style={styles.container}>
      <div style={styles.headerRow}>
        <div>
          <span style={styles.eyebrow}>READER CONVERSATION</span>
          <h3 style={styles.heading} className="font-editorial">
            Discussion ({comments.length})
          </h3>
        </div>
      </div>

      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {/* Comment Submission Form */}
      {isAuthenticated ? (
        <form onSubmit={handleSubmit} style={styles.form} noValidate>
          <div style={styles.inputWrapper}>
            <img
              src={getAvatarUrl(user?.profile?.avatarUrl, user?.name)}
              alt={user?.name || 'User'}
              style={styles.avatar}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = getAvatarUrl('', user?.name);
              }}
            />
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Share your perspective or ask a thoughtful question..."
              className="form-textarea"
              style={styles.textarea}
              rows={3}
              maxLength={1000}
            />
          </div>
          <div style={styles.formActions}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>
              {text.length}/1000 characters
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-gradient btn-sm"
            >
              {submitting ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>
      ) : (
        <div style={styles.loginPrompt}>
          <p style={{ marginBottom: '0.75rem', fontWeight: 600 }}>
            Join the conversation and share your thoughts with the author.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/login" className="btn btn-primary btn-sm">Log In</Link>
            <Link to="/register" className="btn btn-coral btn-sm">Create Free Account</Link>
          </div>
        </div>
      )}

      {/* Comments Feed */}
      {loading ? (
        <LoadingSpinner message="Loading comments..." />
      ) : comments.length === 0 ? (
        <div className="empty-state" style={{ padding: '2.25rem 1.5rem' }}>
          <h3>No Comments Yet</h3>
          <p>Be the first reader to start the conversation below.</p>
        </div>
      ) : (
        <div style={styles.commentList}>
          {comments.map((comment) => {
            const isOwner = user && comment.user && comment.user._id === user._id;
            const canDelete = isOwner || isAdmin;
            const dateStr = comment.createdAt
              ? new Date(comment.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })
              : '';

            return (
              <div key={comment._id} className="card" style={styles.commentCard}>
                <div style={styles.commentHeader}>
                  <div style={styles.commentAuthor}>
                    <img
                      src={getAvatarUrl(comment.user?.profile?.avatarUrl, comment.user?.name)}
                      alt={comment.user?.name || 'User'}
                      style={styles.commentAvatar}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = getAvatarUrl('', comment.user?.name);
                      }}
                    />
                    <div>
                      <span style={styles.authorName}>{comment.user?.name || 'User'}</span>
                      <span style={styles.date}>{dateStr}</span>
                    </div>
                  </div>
                  {canDelete && (
                    <button
                      onClick={() => handleDelete(comment._id)}
                      className="btn btn-danger btn-sm"
                      title={isAdmin && !isOwner ? 'Moderate and delete comment' : 'Delete comment'}
                    >
                      Delete
                    </button>
                  )}
                </div>
                <p style={styles.commentText}>{comment.text}</p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

const styles = {
  container: {
    marginTop: '3rem',
    padding: '2rem',
    backgroundColor: 'var(--bg-cream-alt)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-xl)',
  },
  headerRow: {
    marginBottom: '1.5rem',
  },
  eyebrow: {
    display: 'block',
    fontSize: '0.72rem',
    fontWeight: 800,
    letterSpacing: '0.1em',
    color: 'var(--color-coral)',
    marginBottom: '0.2rem',
  },
  heading: {
    fontSize: '1.6rem',
    fontWeight: 800,
    color: 'var(--text-main)',
  },
  form: {
    marginBottom: '2rem',
    backgroundColor: '#ffffff',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-lg)',
    padding: '1.25rem',
    boxShadow: 'var(--shadow-sm)',
  },
  inputWrapper: {
    display: 'flex',
    gap: '0.85rem',
    alignItems: 'flex-start',
  },
  avatar: {
    width: '42px',
    height: '42px',
    borderRadius: 'var(--radius-full)',
    objectFit: 'cover',
    border: '2px solid var(--color-primary-border)',
    flexShrink: 0,
  },
  textarea: {
    flex: 1,
    minHeight: '95px',
  },
  formActions: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: '0.85rem',
  },
  loginPrompt: {
    padding: '1.5rem',
    backgroundColor: '#ffffff',
    border: '1px solid var(--color-primary-border)',
    borderRadius: 'var(--radius-lg)',
    marginBottom: '2rem',
    color: 'var(--text-main)',
    textAlign: 'center',
  },
  commentList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  commentCard: {
    padding: '1.2rem 1.35rem',
    borderRadius: 'var(--radius-lg)',
  },
  commentHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '0.75rem',
    marginBottom: '0.65rem',
  },
  commentAuthor: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.7rem',
  },
  commentAvatar: {
    width: '36px',
    height: '36px',
    borderRadius: 'var(--radius-full)',
    objectFit: 'cover',
    border: '2px solid var(--color-primary-border)',
  },
  authorName: {
    fontSize: '0.94rem',
    fontWeight: 700,
    color: 'var(--text-main)',
    marginRight: '0.5rem',
  },
  date: {
    fontSize: '0.78rem',
    color: 'var(--text-light)',
  },
  commentText: {
    fontSize: '0.95rem',
    color: 'var(--text-secondary)',
    lineHeight: 1.6,
  },
};

export default CommentSection;
