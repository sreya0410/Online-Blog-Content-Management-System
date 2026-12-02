import React, { useState, useEffect } from 'react';
import * as categoryService from '../services/categoryService';
import AdminNav from '../components/AdminNav';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminCategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await categoryService.getCategories();
      if (res.success) {
        setCategories(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    const trimmedName = name.trim();
    const trimmedDesc = description.trim();

    if (!trimmedName) {
      setError('Category name cannot be empty.');
      return;
    }
    if (trimmedName.length > 50) {
      setError('Category name cannot exceed 50 characters.');
      return;
    }
    if (trimmedDesc.length > 200) {
      setError('Description cannot exceed 200 characters.');
      return;
    }

    setSubmitting(true);

    try {
      if (editingId) {
        // Update existing category
        const res = await categoryService.updateCategory(editingId, { name: trimmedName, description: trimmedDesc });
        if (res.success) {
          setMessage('Category updated successfully');
          setCategories(categories.map((c) => (c._id === editingId ? res.data : c)));
          setEditingId(null);
          setName('');
          setDescription('');
        }
      } else {
        // Create new category
        const res = await categoryService.createCategory({ name: trimmedName, description: trimmedDesc });
        if (res.success) {
          setMessage('New category created successfully');
          setCategories([...categories, res.data]);
          setName('');
          setDescription('');
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to save category');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (cat) => {
    setEditingId(cat._id);
    setName(cat.name);
    setDescription(cat.description || '');
    setMessage('');
    setError('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setName('');
    setDescription('');
  };

  const handleDeleteCategory = async (catId, catName) => {
    if (!window.confirm(`Are you sure you want to delete the category "${catName}"?`)) return;

    setMessage('');
    setError('');
    try {
      const res = await categoryService.deleteCategory(catId);
      if (res.success) {
        setMessage('Category removed successfully');
        setCategories(categories.filter((c) => c._id !== catId));
      }
    } catch (err) {
      setError(err.message || 'Cannot delete category (posts may be assigned)');
    }
  };

  return (
    <div className="main-content">
      <div className="page-header">
        <h1 className="page-title">Category Management</h1>
        <p className="page-subtitle">Organize the publishing taxonomy and topic tags for the platform.</p>
      </div>

      <AdminNav />

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div style={styles.layout}>
        {/* Category Creation / Edit Form Card */}
        <div className="card" style={styles.formCard}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem' }}>
            {editingId ? 'Edit Category' : 'Create New Category'}
          </h2>

          <form onSubmit={handleSaveCategory} noValidate>
            <div className="form-group">
              <label className="form-label">Category Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Artificial Intelligence"
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Description (Optional)</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief summary of topics covered in this category..."
                className="form-textarea"
                rows={3}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
              <button type="submit" disabled={submitting} className="btn btn-primary" style={{ flex: 1 }}>
                {submitting ? 'Saving...' : editingId ? 'Update Category' : 'Add Category'}
              </button>
              {editingId && (
                <button type="button" onClick={handleCancelEdit} className="btn btn-outline">
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Existing Categories List Table */}
        <div className="card" style={{ padding: 0, overflow: 'hidden', flex: 1, borderRadius: 'var(--radius-xl)' }}>
          <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-cream-alt)' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Existing Categories ({categories.length})</h3>
          </div>

          {loading ? (
            <LoadingSpinner message="Loading categories..." />
          ) : categories.length === 0 ? (
            <p style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>No categories configured.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={styles.table}>
                <thead>
                  <tr style={styles.thRow}>
                    <th style={styles.th}>Name</th>
                    <th style={styles.th}>Description</th>
                    <th style={{ ...styles.th, textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat) => (
                    <tr key={cat._id} style={styles.tr}>
                      <td style={{ ...styles.td, fontWeight: 700, color: 'var(--color-primary)' }}>
                        {cat.name}
                      </td>
                      <td style={{ ...styles.td, color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                        {cat.description || '—'}
                      </td>
                      <td style={{ ...styles.td, textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                          <button
                            onClick={() => handleStartEdit(cat)}
                            className="btn btn-outline btn-sm"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(cat._id, cat.name)}
                            className="btn btn-danger btn-sm"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  layout: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '2rem',
    alignItems: 'start',
  },
  formCard: {
    maxWidth: '420px',
    width: '100%',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
    fontSize: '0.9rem',
  },
  thRow: {
    borderBottom: '1px solid var(--border-color)',
  },
  th: {
    padding: '0.75rem 1.25rem',
    fontWeight: 700,
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
    fontSize: '0.75rem',
  },
  tr: {
    borderBottom: '1px solid var(--border-color)',
  },
  td: {
    padding: '0.9rem 1.25rem',
    verticalAlign: 'middle',
  },
};

export default AdminCategoriesPage;
