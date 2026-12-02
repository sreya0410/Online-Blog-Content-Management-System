import React, { useState, useEffect } from 'react';
import * as adminService from '../services/adminService';
import { useAuth } from '../context/AuthContext';
import AdminNav from '../components/AdminNav';
import LoadingSpinner from '../components/LoadingSpinner';
import { getAvatarUrl } from '../utils/avatar';

const AdminUsersPage = () => {
  const { user: currentAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminService.getAllUsers({ limit: 50 });
      if (res.success) {
        setUsers(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleToggle = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    const confirmPrompt = `Are you sure you want to change this user's role to "${newRole}"?`;
    if (!window.confirm(confirmPrompt)) return;

    setMessage('');
    setError('');
    try {
      const res = await adminService.updateUserRole(userId, newRole);
      if (res.success) {
        setMessage(res.message);
        setUsers(users.map((u) => (u._id === userId ? { ...u, role: newRole } : u)));
      }
    } catch (err) {
      setError(err.message || 'Failed to update role');
    }
  };

  const handleDeleteUser = async (userId, name) => {
    const prompt = `Warning: Permanently deleting user "${name}" will cascade delete all their stories and comments. Proceed?`;
    if (!window.confirm(prompt)) return;

    setMessage('');
    setError('');
    try {
      const res = await adminService.deleteUser(userId);
      if (res.success) {
        setMessage(res.message);
        setUsers(users.filter((u) => u._id !== userId));
      }
    } catch (err) {
      setError(err.message || 'Failed to delete user');
    }
  };

  return (
    <div className="main-content">
      <div className="page-header">
        <h1 className="page-title">User Management</h1>
        <p className="page-subtitle">Inspect registered authors, elevate administrators, and manage accounts.</p>
      </div>

      <AdminNav />

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <LoadingSpinner message="Loading users..." />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.thRow}>
                  <th style={styles.th}>User</th>
                  <th style={styles.th}>Email</th>
                  <th style={styles.th}>Role</th>
                  <th style={styles.th}>Joined</th>
                  <th style={{ ...styles.th, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const isSelf = currentAdmin?._id === user._id;
                  const joinedDate = user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '';

                  return (
                    <tr key={user._id} style={styles.tr}>
                      <td style={styles.td}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <img
                            src={getAvatarUrl(user.profile?.avatarUrl, user.name)}
                            alt={user.name}
                            style={styles.avatar}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = getAvatarUrl('', user.name);
                            }}
                          />
                          <div>
                            <span style={{ fontWeight: 700, display: 'block' }}>{user.name}</span>
                            {isSelf && <span style={{ fontSize: '0.75rem', color: 'var(--color-primary)' }}>(You)</span>}
                          </div>
                        </div>
                      </td>
                      <td style={styles.td}>{user.email}</td>
                      <td style={styles.td}>
                        <span className={`badge ${user.role === 'admin' ? 'badge-admin' : 'badge-primary'}`}>
                          {user.role}
                        </span>
                      </td>
                      <td style={styles.td}>{joinedDate}</td>
                      <td style={{ ...styles.td, textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                          <button
                            disabled={isSelf}
                            onClick={() => handleRoleToggle(user._id, user.role)}
                            className="btn btn-outline btn-sm"
                            title={isSelf ? 'Cannot demote self' : 'Toggle between user and admin'}
                          >
                            {user.role === 'admin' ? 'Demote to User' : 'Promote to Admin'}
                          </button>
                          <button
                            disabled={isSelf}
                            onClick={() => handleDeleteUser(user._id, user.name)}
                            className="btn btn-danger btn-sm"
                            title={isSelf ? 'Cannot delete self' : 'Delete user'}
                          >
                            Delete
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
    width: '34px',
    height: '34px',
    borderRadius: 'var(--radius-full)',
    objectFit: 'cover',
  },
};

export default AdminUsersPage;
