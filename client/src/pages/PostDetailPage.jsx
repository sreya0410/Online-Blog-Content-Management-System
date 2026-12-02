import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import * as postService from '../services/postService';
import { useAuth } from '../context/AuthContext';
import CommentSection from '../components/CommentSection';
import LoadingSpinner from '../components/LoadingSpinner';
import { getAvatarUrl, getFallbackCoverUrl } from '../utils/avatar';
import { getCategoryVisual } from '../utils/media';

const PostDetailPage = () => {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage] = useState(location.state?.successMessage || '');

  useEffect(() => {
    const fetchPost = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await postService.getPostById(id);
        if (res.success) {
          setPost(res.data);
        }
      } catch (err) {
        setError(err.message || 'Could not find or view this blog post.');
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to permanently delete this story?')) return;
    try {
      const res = await postService.deletePost(id);
      if (res.success) {
        navigate('/');
      }
    } catch (err) {
      setError(err.message || 'Failed to delete story');
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading editorial article..." />;
  }

  if (error || !post) {
    return (
      <div className="main-content" style={{ maxWidth: '680px', marginTop: '2rem' }}>
        <div className="alert alert-error">
          <p>{error || 'Story not found'}</p>
        </div>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          ← Back to Magazine Home
        </Link>
      </div>
    );
  }

  const isAuthor = user && post.author && (user._id === post.author._id || user._id === post.author);
  const canManage = isAuthor || isAdmin;
  const formattedDate = post.createdAt
    ? new Date(post.createdAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : '';
  const wordCount = post.content ? post.content.trim().split(/\s+/).length : 0;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  const categoryVisual = getCategoryVisual(post.category?.name);
  const coverSrc = post.coverImageUrl || categoryVisual.image;
  const fallbackCover = getFallbackCoverUrl(post.category?.name);

  return (
    <article className="main-content" style={{ maxWidth: '880px' }}>
      {successMessage && <div className="alert alert-success">{successMessage}</div>}

      {/* Top Breadcrumb & Author/Admin Actions */}
      <div style={styles.metaTop}>
        <Link to="/" style={styles.backLink}>
          ← Back to Stories
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap', marginLeft: 'auto' }}>
          {post.category && (
            <Link
              to={`/category/${post.category._id}`}
              className="badge"
              style={{ backgroundColor: categoryVisual.softBg, color: categoryVisual.accent }}
            >
              {post.category.name}
            </Link>
          )}
          {post.status === 'draft' && (
            <span className="badge badge-draft">Draft (Unpublished)</span>
          )}
          {canManage && (
            <>
              <Link to={`/edit-post/${post._id}`} className="btn btn-outline btn-sm">
                Edit Story
              </Link>
              <button onClick={handleDelete} className="btn btn-danger btn-sm">
                Delete
              </button>
            </>
          )}
        </div>
      </div>

      {/* Editorial Header */}
      <header style={styles.header}>
        <h1 style={styles.title} className="font-editorial">{post.title}</h1>

        {/* Author Spotlight Strip */}
        <div style={styles.authorStrip}>
          <img
            src={getAvatarUrl(post.author?.profile?.avatarUrl, post.author?.name)}
            alt={post.author?.name || 'Author'}
            style={styles.authorAvatar}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = getAvatarUrl('', post.author?.name);
            }}
          />
          <div style={{ flex: 1 }}>
            <Link to={`/author/${post.author?._id || ''}`} style={styles.authorName}>
              {post.author?.name || 'Anonymous Author'}
            </Link>
            <div style={styles.subMeta}>
              <span>Published on {formattedDate}</span>
              <span>•</span>
              <span>{readTime} min read</span>
            </div>
            {post.author?.profile?.bio && (
              <p style={styles.authorBio}>{post.author.profile.bio}</p>
            )}
          </div>
          {post.author?._id && (
            <Link to={`/author/${post.author._id}`} className="btn btn-outline btn-sm">
              More by Author
            </Link>
          )}
        </div>
      </header>

      {/* Large Hero Cover Image */}
      <div style={styles.coverWrapper}>
        <img
          src={coverSrc}
          alt={post.title}
          style={styles.coverImage}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = fallbackCover;
          }}
        />
      </div>

      {/* Article Reading Column */}
      <div className="card" style={styles.articleCard}>
        <div className="article-body" style={styles.body}>
          {post.content.split('\n').map((paragraph, index) => {
            if (!paragraph.trim()) return null;
            return (
              <p key={index} style={styles.paragraph}>
                {paragraph}
              </p>
            );
          })}
        </div>
      </div>

      {/* Discussion & Comments */}
      <CommentSection postId={post._id} />
    </article>
  );
};

const styles = {
  metaTop: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '0.75rem',
    marginBottom: '1.5rem',
  },
  backLink: {
    fontSize: '0.9rem',
    fontWeight: 700,
    color: 'var(--color-primary)',
  },
  header: {
    marginBottom: '2rem',
  },
  title: {
    fontSize: 'clamp(2rem, 4.2vw, 3rem)',
    fontWeight: 800,
    lineHeight: 1.18,
    letterSpacing: '-0.025em',
    color: 'var(--text-main)',
    marginBottom: '1.5rem',
  },
  authorStrip: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
    padding: '1.15rem 1.35rem',
    backgroundColor: 'var(--bg-surface)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-lg)',
    boxShadow: 'var(--shadow-sm)',
  },
  authorAvatar: {
    width: '54px',
    height: '54px',
    borderRadius: 'var(--radius-full)',
    objectFit: 'cover',
    border: '2.5px solid var(--color-primary-border)',
  },
  authorName: {
    fontSize: '1.05rem',
    fontWeight: 800,
    color: 'var(--text-main)',
    display: 'block',
  },
  subMeta: {
    fontSize: '0.84rem',
    color: 'var(--text-muted)',
    display: 'flex',
    gap: '0.45rem',
    flexWrap: 'wrap',
    marginTop: '0.1rem',
  },
  authorBio: {
    fontSize: '0.84rem',
    color: 'var(--text-secondary)',
    marginTop: '0.35rem',
  },
  coverWrapper: {
    width: '100%',
    height: 'clamp(240px, 44vw, 440px)',
    borderRadius: 'var(--radius-xl)',
    overflow: 'hidden',
    marginBottom: '2rem',
    boxShadow: 'var(--shadow-lg)',
    border: '3px solid #ffffff',
  },
  coverImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  articleCard: {
    padding: '2.25rem clamp(1.25rem, 4vw, 3rem)',
    borderRadius: 'var(--radius-xl)',
    boxShadow: 'var(--shadow-sm)',
  },
  body: {
    fontSize: '1.12rem',
    lineHeight: 1.88,
    color: '#2d233c',
  },
  paragraph: {
    marginBottom: '1.55rem',
  },
};

export default PostDetailPage;
