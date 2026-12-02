import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import * as postService from '../services/postService';
import * as categoryService from '../services/categoryService';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { COVER_PRESETS } from '../utils/media';

const EditPostPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [formData, setFormData] = useState({
    title: '',
    category: '',
    coverImageUrl: '',
    content: '',
    status: 'draft',
  });
  const [categories, setCategories] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const [postRes, catRes] = await Promise.all([
          postService.getPostById(id),
          categoryService.getCategories(),
        ]);

        if (catRes.success) setCategories(catRes.data);

        if (postRes.success) {
          const post = postRes.data;
          const postAuthorId = post.author?._id || post.author;
          const isOwner = user && postAuthorId === user._id;

          if (!isOwner && !isAdmin) {
            setLoadError('Access denied: You are only authorized to edit your own blog posts.');
            return;
          }

          setFormData({
            title: post.title || '',
            category: post.category?._id || post.category || '',
            coverImageUrl: post.coverImageUrl || '',
            content: post.content || '',
            status: post.status || 'draft',
          });
        }
      } catch (err) {
        setLoadError(err.message || 'Failed to load post for editing');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, user, isAdmin]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (statusOverride = null) => {
    setError('');

    const trimmedTitle = formData.title.trim();
    const trimmedContent = formData.content.trim();
    const trimmedCover = formData.coverImageUrl.trim();

    if (!trimmedTitle) {
      setError('Title cannot be blank.');
      return;
    }
    if (trimmedTitle.length > 150) {
      setError('Title cannot exceed 150 characters.');
      return;
    }
    if (!trimmedContent) {
      setError('Content cannot be blank.');
      return;
    }
    if (!formData.category) {
      setError('Please select a category.');
      return;
    }
    if (trimmedCover && !/^https?:\/\/.+/i.test(trimmedCover)) {
      setError('Cover image URL must start with http:// or https://');
      return;
    }

    const nextStatus = statusOverride || formData.status;

    setSaving(true);
    try {
      const payload = {
        title: trimmedTitle,
        content: formData.content,
        category: formData.category,
        coverImageUrl: trimmedCover,
        status: nextStatus,
      };

      const res = await postService.updatePost(id, payload);
      if (res.success) {
        const successMessage =
          nextStatus === 'published'
            ? 'Story updated and published successfully!'
            : 'Story saved as draft.';
        navigate(`/posts/${id}`, { state: { successMessage } });
      }
    } catch (err) {
      setError(err.message || 'Failed to update post');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading post editor..." />;
  }

  if (loadError) {
    return (
      <div className="main-content" style={{ maxWidth: '680px', marginTop: '2rem' }}>
        <div className="alert alert-error">{loadError}</div>
        <Link to="/my-posts" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          ← Back to My Stories
        </Link>
      </div>
    );
  }

  return (
    <div className="main-content" style={{ maxWidth: '880px' }}>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span style={styles.eyebrow}>EDITORIAL STUDIO</span>
          <h1 className="page-title">Edit Story</h1>
          <p className="page-subtitle">Refine your draft or update your live published story.</p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleUpdate('draft')}
            className="btn btn-outline"
          >
            {saving ? 'Saving...' : 'Save as Draft'}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleUpdate('published')}
            className="btn btn-gradient"
          >
            {saving ? 'Saving...' : formData.status === 'published' ? 'Update Live' : 'Publish Story'}
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={styles.editorCard}>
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
            className="form-input font-editorial"
            style={{ fontSize: '1.4rem', fontWeight: 700, padding: '0.9rem 1.1rem' }}
            required
          />
        </div>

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
            <label className="form-label">Cover Image URL</label>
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
            Or switch to a curated cover photograph:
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

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Story Content *</label>
          <textarea
            name="content"
            value={formData.content}
            onChange={handleChange}
            className="form-textarea"
            style={{ minHeight: '360px', fontSize: '1.03rem', lineHeight: 1.75 }}
            required
          />
        </div>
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

export default EditPostPage;
