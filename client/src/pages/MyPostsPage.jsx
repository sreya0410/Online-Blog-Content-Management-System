import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import * as postService from '../services/postService';
import LoadingSpinner from '../components/LoadingSpinner';
import { getCategoryVisual } from '../utils/media';
import { getFallbackCoverUrl } from '../utils/avatar';

const MyPostsPage = () => {
  const location = useLocation();
  const [posts, setPosts] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all', 'published', 'draft'
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(location.state?.successMessage || '');
  const [error, setError] = useState('');

  const fetchMyPosts = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await postService.getMyPosts();
      if (res.success) {
        setPosts(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load your posts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyPosts();
  }, []);

  const handleToggleStatus = async (post) => {
    const nextStatus = post.status === 'published' ? 'draft' : 'published';
    setMessage('');
    setError('');
    try {
      const res = await postService.updatePost(post._id, { status: nextStatus });
      if (res.success) {
        setMessage(
          nextStatus === 'published'
            ? `"${post.title}" has been published!`
            : `"${post.title}" has been moved back to drafts.`
        );
        fetchMyPosts();
      }
    } catch (err) {
      setError(err.message || 'Failed to update post status');
    }
  };

  const handleDelete = async (postId, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;
    setMessage('');
    setError('');
    try {
      const res = await postService.deletePost(postId);
      if (res.success) {
        setPosts(posts.filter((p) => p._id !== postId));
        setMessage('Story and its comments deleted successfully.');
      }
    } catch (err) {
      setError(err.message || 'Failed to delete post');
    }
  };

  const publishedPosts = posts.filter((p) => p.status === 'published');
  const draftPosts = posts.filter((p) => p.status === 'draft');

  const renderPostRow = (post) => {
    const dateStr = post.createdAt
      ? new Date(post.createdAt).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      : '';
    const catVisual = getCategoryVisual(post.category?.name);
    const thumbSrc = post.coverImageUrl || catVisual.image;

    return (
      <div key={post._id} className="card card-hover" style={styles.postItem}>
        <img
          src={thumbSrc}
          alt={post.title}
          style={styles.thumb}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = getFallbackCoverUrl(post.category?.name);
          }}
        />
        <div style={{ flex: 1, minWidth: '200px' }}>
          <div style={{ display: 'flex', gap: '0.55rem', alignItems: 'center', marginBottom: '0.45rem', flexWrap: 'wrap' }}>
            <span className={`badge ${post.status === 'published' ? 'badge-published' : 'badge-draft'}`}>
              {post.status}
            </span>
            {post.category && (
              <span
                className="badge"
                style={{ backgroundColor: catVisual.softBg, color: catVisual.accent }}
              >
                {post.category.name}
              </span>
            )}
            <span style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>{dateStr}</span>
          </div>

          <h3 style={styles.postTitle} className="font-editorial">
            <Link to={`/posts/${post._id}`} style={{ color: 'var(--text-main)' }}>
              {post.title}
            </Link>
          </h3>
          <p style={styles.snippet}>
            {post.content ? `${post.content.substring(0, 120)}...` : ''}
          </p>
        </div>

        <div style={styles.actions}>
          <Link to={`/posts/${post._id}`} className="btn btn-outline btn-sm">
            View
          </Link>
          <button
            onClick={() => handleToggleStatus(post)}
            className="btn btn-outline btn-sm"
          >
            {post.status === 'published' ? 'Unpublish' : 'Publish'}
          </button>
          <Link to={`/edit-post/${post._id}`} className="btn btn-primary btn-sm">
            Edit
          </Link>
          <button onClick={() => handleDelete(post._id, post.title)} className="btn btn-danger btn-sm">
            Delete
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="main-content">
      {/* Header */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span style={styles.eyebrow}>AUTHOR WORKSPACE</span>
          <h1 className="page-title">My Stories Dashboard</h1>
          <p className="page-subtitle">Track your publishing activity, manage drafts, and refine live stories.</p>
        </div>
        <Link to="/create-post" className="btn btn-gradient">
          Write New Story
        </Link>
      </div>

      {/* Author Statistics Cards */}
      <div style={styles.statsGrid}>
        <div className="card" style={{ ...styles.statCard, background: 'linear-gradient(135deg, #6d28d9 0%, #8b5cf6 100%)', color: '#fff' }}>
          <span style={styles.statLabelLight}>TOTAL STORIES</span>
          <span style={styles.statValueLight}>{posts.length}</span>
          <span style={styles.statHintLight}>All articles created</span>
        </div>

        <div className="card" style={{ ...styles.statCard, background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)', color: '#fff' }}>
          <span style={styles.statLabelLight}>PUBLISHED LIVE</span>
          <span style={styles.statValueLight}>{publishedPosts.length}</span>
          <span style={styles.statHintLight}>Visible to readers</span>
        </div>

        <div className="card" style={{ ...styles.statCard, background: 'linear-gradient(135deg, #f43f5e 0%, #f97316 100%)', color: '#fff' }}>
          <span style={styles.statLabelLight}>SAVED DRAFTS</span>
          <span style={styles.statValueLight}>{draftPosts.length}</span>
          <span style={styles.statHintLight}>Private works in progress</span>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {/* Filter Tabs */}
      <div style={styles.tabs}>
        <button
          onClick={() => setFilter('all')}
          style={{
            ...styles.tabBtn,
            borderBottom: filter === 'all' ? '2.5px solid var(--color-primary)' : '2.5px solid transparent',
            color: filter === 'all' ? 'var(--color-primary)' : 'var(--text-muted)',
          }}
        >
          All Stories ({posts.length})
        </button>
        <button
          onClick={() => setFilter('published')}
          style={{
            ...styles.tabBtn,
            borderBottom: filter === 'published' ? '2.5px solid var(--color-primary)' : '2.5px solid transparent',
            color: filter === 'published' ? 'var(--color-primary)' : 'var(--text-muted)',
          }}
        >
          Published ({publishedPosts.length})
        </button>
        <button
          onClick={() => setFilter('draft')}
          style={{
            ...styles.tabBtn,
            borderBottom: filter === 'draft' ? '2.5px solid var(--color-primary)' : '2.5px solid transparent',
            color: filter === 'draft' ? 'var(--color-primary)' : 'var(--text-muted)',
          }}
        >
          Drafts ({draftPosts.length})
        </button>
      </div>

      {/* Posts Display */}
      {loading ? (
        <LoadingSpinner message="Loading your stories..." />
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <h3>No Stories Found</h3>
          <p>You haven&apos;t written any articles yet. Start drafting your first story now.</p>
          <Link to="/create-post" className="btn btn-gradient" style={{ marginTop: '1rem' }}>
            Write Your First Story
          </Link>
        </div>
      ) : filter === 'all' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.25rem' }}>
          {/* Separate Published Section */}
          <div>
            <h2 style={styles.groupHeading} className="font-editorial">
              Published Stories ({publishedPosts.length})
            </h2>
            {publishedPosts.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No published stories yet.</p>
            ) : (
              <div style={styles.postsList}>{publishedPosts.map(renderPostRow)}</div>
            )}
          </div>

          {/* Separate Drafts Section */}
          <div>
            <h2 style={styles.groupHeading} className="font-editorial">
              Saved Drafts ({draftPosts.length})
            </h2>
            {draftPosts.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No saved drafts right now.</p>
            ) : (
              <div style={styles.postsList}>{draftPosts.map(renderPostRow)}</div>
            )}
          </div>
        </div>
      ) : filter === 'published' ? (
        publishedPosts.length === 0 ? (
          <div className="empty-state">
            <h3>No Published Stories</h3>
            <p>Publish one of your drafts to make it visible to readers.</p>
          </div>
        ) : (
          <div style={styles.postsList}>{publishedPosts.map(renderPostRow)}</div>
        )
      ) : draftPosts.length === 0 ? (
        <div className="empty-state">
          <h3>No Drafts Found</h3>
          <p>All your stories are currently published, or you haven&apos;t saved a draft yet.</p>
        </div>
      ) : (
        <div style={styles.postsList}>{draftPosts.map(renderPostRow)}</div>
      )}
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
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '1.25rem',
    marginBottom: '2rem',
  },
  statCard: {
    display: 'flex',
    flexDirection: 'column',
    padding: '1.4rem 1.5rem',
    border: 'none',
    boxShadow: 'var(--shadow-md)',
  },
  statLabelLight: {
    fontSize: '0.72rem',
    fontWeight: 800,
    letterSpacing: '0.08em',
    opacity: 0.9,
    marginBottom: '0.35rem',
  },
  statValueLight: {
    fontFamily: "'Fraunces', Georgia, serif",
    fontSize: '2.25rem',
    fontWeight: 800,
    lineHeight: 1.1,
    marginBottom: '0.3rem',
  },
  statHintLight: {
    fontSize: '0.82rem',
    opacity: 0.85,
  },
  tabs: {
    display: 'flex',
    gap: '1.5rem',
    borderBottom: '1px solid var(--border-color)',
    marginBottom: '1.75rem',
    overflowX: 'auto',
  },
  tabBtn: {
    background: 'none',
    border: 'none',
    padding: '0.75rem 0.25rem',
    fontSize: '0.94rem',
    fontWeight: 700,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transition: 'var(--transition)',
  },
  groupHeading: {
    fontSize: '1.3rem',
    fontWeight: 800,
    color: 'var(--text-main)',
    marginBottom: '1rem',
  },
  postsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.15rem',
  },
  postItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '1.25rem',
    padding: '1.2rem',
    flexWrap: 'wrap',
  },
  thumb: {
    width: '120px',
    height: '86px',
    borderRadius: 'var(--radius-md)',
    objectFit: 'cover',
    flexShrink: 0,
    border: '1px solid var(--border-color)',
  },
  postTitle: {
    fontSize: '1.2rem',
    fontWeight: 700,
    marginBottom: '0.35rem',
  },
  snippet: {
    fontSize: '0.88rem',
    color: 'var(--text-muted)',
  },
  actions: {
    display: 'flex',
    gap: '0.55rem',
    flexShrink: 0,
    flexWrap: 'wrap',
  },
};

export default MyPostsPage;
