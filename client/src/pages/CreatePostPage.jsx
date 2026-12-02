import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import * as postService from '../services/postService';
import * as categoryService from '../services/categoryService';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { COVER_PRESETS } from '../utils/media';

const CreatePostPage = () => {
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    coverImageUrl: '',
    content: '',
  });
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const loadCategories = async () => {
      setLoadingCategories(true);
      try {
        const res = await categoryService.getCategories();
        if (res.success && res.data.length > 0) {
          setCategories(res.data);
          setFormData((prev) => ({ ...prev, category: res.data[0]._id }));
        }
      } catch (err) {
        setError(err.message || 'Failed to load categories');
      } finally {
        setLoadingCategories(false);
      }
    };

    loadCategories();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (status) => {
    setError('');

    const trimmedTitle = formData.title.trim();
    const trimmedContent = formData.content.trim();
    const trimmedCover = formData.coverImageUrl.trim();

    if (!trimmedTitle) {
      setError('Please provide a title for your blog post.');
      return;
    }
    if (trimmedTitle.length > 150) {
      setError('Title cannot exceed 150 characters.');
      return;
    }
    if (!trimmedContent) {
      setError('Please provide content for your blog post.');
      return;
    }
    if (!formData.category) {
      setError('Please select a category for your story.');
      return;
    }
    if (trimmedCover && !/^https?:\/\/.+/i.test(trimmedCover)) {
      setError('Cover image URL must start with http:// or https://');
      return;
    }

    setLoading(true);
    try {
      const res = await postService.createPost({
        title: trimmedTitle,
        content: formData.content,
        category: formData.category,
        coverImageUrl: trimmedCover,
        status,
      });
      if (res.success) {
        if (status === 'published') {
          navigate(`/posts/${res.data._id}`, {
            state: { successMessage: 'Your story has been published!' },
          });
        } else {
          navigate('/my-posts', {
            state: { successMessage: 'Draft saved! You can edit or publish it anytime.' },
          });
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to save blog post');
    } finally {
      setLoading(false);
    }
  };

  if (loadingCategories) {
    return <LoadingSpinner message="Preparing editorial studio..." />;
  }

  return (
    <div className="main-content" style={{ maxWidth: '880px' }}>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span style={styles.eyebrow}>EDITORIAL STUDIO</span>
          <h1 className="page-title">Create New Story</h1>
          <p className="page-subtitle">Draft your insights, add a visual cover, and publish to the magazine.</p>
        </div>

        {/* Top Action Buttons */}
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            disabled={loading || categories.length === 0}
            onClick={() => handleSave('draft')}
            className="btn btn-outline"
          >
            {loading ? 'Saving...' : 'Save Draft'}
          </button>
          <button
            type="button"
            disabled={loading || categories.length === 0}
            onClick={() => handleSave('published')}
            className="btn btn-gradient"
          >
            {loading ? 'Publishing...' : 'Publish Now'}
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {categories.length === 0 ? (
        <div className="empty-state">
          <h3>No Categories Available</h3>
          <p>A blog post needs a category before it can be saved or published.</p>
          {isAdmin ? (
            <Link to="/admin/categories" className="btn btn-gradient" style={{ marginTop: '1rem' }}>
              Create Categories in Admin Panel
            </Link>
          ) : (
            <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
              Please ask an administrator to create at least one category.
            </p>
          )}
        </div>
      ) : (
        <div className="card" style={styles.editorCard}>
          {/* Title input */}
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <label className="form-label">Story Title *</label>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>
                {formData.title.length}/150
              </span>
            </div>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              maxLength={150}
              placeholder="Write a clear, captivating headline..."
              className="form-input font-editorial"
              style={{ fontSize: '1.4rem', fontWeight: 700, padding: '0.9rem 1.1rem' }}
              required
            />
          </div>

          {/* Category & Cover Image Grid */}
          <div style={styles.grid2}>
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="form-select"
                required
              >
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Cover Image URL (Optional)</label>
              <input
                type="url"
                name="coverImageUrl"
                value={formData.coverImageUrl}
                onChange={handleChange}
                placeholder="https://images.unsplash.com/..."
                className="form-input"
              />
            </div>
          </div>

          {/* Quick Curated Cover Presets */}
          <div style={{ marginBottom: '1.25rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>
              Or pick a quick editorial cover photograph:
            </span>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {COVER_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, coverImageUrl: preset.url }))}
                  className="btn btn-outline btn-sm"
                  style={{
                    borderColor: formData.coverImageUrl === preset.url ? 'var(--color-primary)' : undefined,
                    color: formData.coverImageUrl === preset.url ? 'var(--color-primary)' : undefined,
                  }}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {formData.coverImageUrl.trim() && (
            <div style={{ marginBottom: '1.5rem' }}>
              <p style={{ fontSize: '0.825rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.45rem' }}>
                Cover Preview
              </p>
              <img
                src={formData.coverImageUrl.trim()}
                alt="Cover preview"
                style={{ width: '100%', maxHeight: '260px', objectFit: 'cover', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            </div>
          )}

          {/* Story Body */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Story Content *</label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              placeholder="Tell your story... Separate paragraphs with blank lines for clean magazine formatting."
              className="form-textarea"
              style={{ minHeight: '360px', fontSize: '1.03rem', lineHeight: 1.75 }}
              required
            />
          </div>
        </div>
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
  editorCard: {
    padding: '2rem',
    borderRadius: 'var(--radius-xl)',
    boxShadow: 'var(--shadow-md)',
  },
  grid2: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: '1rem',
  },
};

export default CreatePostPage;
