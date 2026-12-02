import React from 'react';
import { Link } from 'react-router-dom';
import { getAvatarUrl, getFallbackCoverUrl } from '../utils/avatar';
import { getCategoryVisual } from '../utils/media';

/**
 * Reusable Editorial Blog Card Component for feeds and search results
 */
const BlogCard = ({ post }) => {
  if (!post) return null;

  const formattedDate = post.createdAt
    ? new Date(post.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '';

  const wordCount = post.content ? post.content.trim().split(/\s+/).length : 0;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  const cleanText = post.content ? post.content.replace(/<[^>]*>?/gm, '').trim() : '';
  const snippet = cleanText.length > 115 ? `${cleanText.substring(0, 115)}...` : cleanText;

  const categoryTheme = getCategoryVisual(post.category?.name);
  const coverSrc = post.coverImageUrl || categoryTheme.image;
  const fallbackCover = getFallbackCoverUrl(post.category?.name);

  return (
    <article className="card card-hover blog-card" style={styles.card}>
      {/* Cover Photograph */}
      <Link to={`/posts/${post._id}`} style={styles.imageWrapper}>
        <img
          src={coverSrc}
          alt={post.title}
          className="blog-card-img"
          style={styles.image}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = fallbackCover;
          }}
        />
        <div style={styles.imageOverlay} />
        {post.category && (
          <span
            className="badge"
            style={{
              ...styles.badge,
              backgroundColor: 'rgba(255, 255, 255, 0.94)',
              color: categoryTheme.accent,
            }}
          >
            {post.category.name || 'General'}
          </span>
        )}
        {post.status === 'draft' && (
          <span className="badge badge-draft" style={{ ...styles.badge, right: '14px', left: 'auto' }}>
            Draft
          </span>
        )}
      </Link>

      {/* Card Content */}
      <div style={styles.content}>
        <h3 style={styles.title} className="font-editorial">
          <Link to={`/posts/${post._id}`} className="blog-card-title" style={styles.titleLink}>
            {post.title}
          </Link>
        </h3>

        <p style={styles.snippet}>{snippet}</p>

        {/* Author Footer */}
        <div style={styles.footer}>
          <div style={styles.authorInfo}>
            <img
              src={getAvatarUrl(post.author?.profile?.avatarUrl, post.author?.name)}
              alt={post.author?.name || 'Author'}
              style={styles.authorAvatar}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = getAvatarUrl('', post.author?.name);
              }}
            />
            <div>
              <Link to={`/author/${post.author?._id || ''}`} style={styles.authorName}>
                {post.author?.name || 'Anonymous Author'}
              </Link>
              <div style={styles.metaRow}>
                <span>{formattedDate}</span>
                <span>•</span>
                <span>{readTime} min read</span>
              </div>
            </div>
          </div>

          <Link to={`/posts/${post._id}`} className="btn btn-primary btn-sm" style={styles.readBtn}>
            Read →
          </Link>
        </div>
      </div>
    </article>
  );
};

const styles = {
  card: {
    padding: 0,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    borderRadius: 'var(--radius-xl)',
  },
  imageWrapper: {
    position: 'relative',
    display: 'block',
    width: '100%',
    height: '220px',
    backgroundColor: '#e9d8fd',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.35s ease',
  },
  imageOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(180deg, rgba(26,16,43,0.18) 0%, rgba(26,16,43,0) 45%)',
    pointerEvents: 'none',
  },
  badge: {
    position: 'absolute',
    top: '14px',
    left: '14px',
    boxShadow: 'var(--shadow-sm)',
  },
  content: {
    padding: '1.35rem 1.4rem',
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
  },
  title: {
    fontSize: '1.25rem',
    fontWeight: 700,
    lineHeight: 1.35,
    marginBottom: '0.6rem',
  },
  titleLink: {
    color: 'var(--text-main)',
    transition: 'var(--transition)',
  },
  snippet: {
    fontSize: '0.92rem',
    color: 'var(--text-muted)',
    lineHeight: 1.6,
    marginBottom: '1.35rem',
    flex: 1,
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '0.75rem',
    flexWrap: 'wrap',
    paddingTop: '0.95rem',
    borderTop: '1px solid var(--border-color)',
  },
  authorInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.65rem',
  },
  authorAvatar: {
    width: '38px',
    height: '38px',
    borderRadius: 'var(--radius-full)',
    objectFit: 'cover',
    border: '2px solid var(--color-primary-border)',
  },
  authorName: {
    fontSize: '0.88rem',
    fontWeight: 700,
    color: 'var(--text-main)',
    display: 'block',
  },
  metaRow: {
    fontSize: '0.76rem',
    color: 'var(--text-light)',
    display: 'flex',
    gap: '0.35rem',
  },
  readBtn: {
    flexShrink: 0,
    borderRadius: 'var(--radius-full)',
  },
};

export default BlogCard;
