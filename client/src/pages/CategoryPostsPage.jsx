import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import * as postService from '../services/postService';
import * as categoryService from '../services/categoryService';
import BlogCard from '../components/BlogCard';
import CategoryList from '../components/CategoryList';
import LoadingSpinner from '../components/LoadingSpinner';
import { getCategoryVisual } from '../utils/media';

const CategoryPostsPage = () => {
  const { categoryId } = useParams();
  const [category, setCategory] = useState(null);
  const [categories, setCategories] = useState([]);
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setPage(1);
  }, [categoryId]);

  useEffect(() => {
    const fetchCategoryData = async () => {
      setLoading(true);
      setError('');
      try {
        const [catRes, allCatsRes, postsRes] = await Promise.all([
          categoryService.getCategoryById(categoryId),
          categoryService.getCategories(),
          postService.getPosts({ category: categoryId, page, limit: 6 }),
        ]);

        if (catRes.success) setCategory(catRes.data);
        if (allCatsRes.success) setCategories(allCatsRes.data);
        if (postsRes.success) {
          setPosts(postsRes.data);
          setPagination(postsRes.pagination || { total: postsRes.data.length, pages: 1 });
        }
      } catch (err) {
        setError(err.message || 'Failed to load category stories.');
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryData();
  }, [categoryId, page]);

  const visual = getCategoryVisual(category?.name);

  return (
    <div>
      {/* Colourful Category Visual Hero Banner */}
      <section style={styles.banner}>
        <img src={visual.image} alt={category?.name || 'Topic'} style={styles.bannerBg} />
        <div style={{ ...styles.bannerOverlay, background: visual.gradient }} />
        <div style={styles.bannerInner}>
          <Link to="/" style={styles.backLink}>
            ← Back to All Stories
          </Link>
          <h1 style={styles.bannerTitle} className="font-editorial">
            {category?.name || 'Category'}
          </h1>
          {category?.description && (
            <p style={styles.bannerSubtitle}>{category.description}</p>
          )}
          <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#fff', marginTop: '0.85rem' }}>
            {pagination.total} Published {pagination.total === 1 ? 'Article' : 'Articles'}
          </span>
        </div>
      </section>

      <div className="main-content">
        <div style={{ marginBottom: '2rem' }}>
          <CategoryList categories={categories} activeCategoryId={categoryId} />
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <LoadingSpinner message="Loading category stories..." />
        ) : posts.length === 0 ? (
          <div className="empty-state">
            <h3>No Stories in this Category Yet</h3>
            <p>Be the first author to publish a story under this topic!</p>
            <Link to="/create-post" className="btn btn-gradient" style={{ marginTop: '1rem' }}>
              Write a Story
            </Link>
          </div>
        ) : (
          <>
            <div className="grid-cards">
              {posts.map((post) => (
                <BlogCard key={post._id} post={post} />
              ))}
            </div>

            {pagination.pages > 1 && (
              <div style={styles.pagination}>
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="btn btn-outline btn-sm"
                >
                  ← Previous
                </button>
                <span style={styles.pageInfo}>
                  Page {page} of {pagination.pages}
                </span>
                <button
                  disabled={page >= pagination.pages}
                  onClick={() => setPage(page + 1)}
                  className="btn btn-outline btn-sm"
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

const styles = {
  banner: {
    position: 'relative',
    padding: '3.5rem 1.5rem',
    color: '#ffffff',
    overflow: 'hidden',
  },
  bannerBg: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  bannerOverlay: {
    position: 'absolute',
    inset: 0,
  },
  bannerInner: {
    position: 'relative',
    zIndex: 2,
    maxWidth: '1240px',
    margin: '0 auto',
  },
  backLink: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: 700,
    fontSize: '0.88rem',
    display: 'inline-block',
    marginBottom: '0.75rem',
  },
  bannerTitle: {
    fontSize: 'clamp(2rem, 4vw, 2.85rem)',
    fontWeight: 800,
    color: '#ffffff',
    marginBottom: '0.4rem',
  },
  bannerSubtitle: {
    fontSize: '1.05rem',
    color: 'rgba(255, 255, 255, 0.92)',
    maxWidth: '640px',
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

export default CategoryPostsPage;
