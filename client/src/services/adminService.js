import API from './api';

export const getDashboardStats = async () => {
  const response = await API.get('/admin/stats');
  return response.data;
};

export const getAllUsers = async (params = {}) => {
  const response = await API.get('/admin/users', { params });
  return response.data;
};

export const updateUserRole = async (userId, role) => {
  const response = await API.put(`/admin/users/${userId}/role`, { role });
  return response.data;
};

export const deleteUser = async (userId) => {
  const response = await API.delete(`/admin/users/${userId}`);
  return response.data;
};

export const getAllAdminPosts = async (params = {}) => {
  const response = await API.get('/admin/posts', { params });
  return response.data;
};

export const getAllAdminComments = async (params = {}) => {
  const response = await API.get('/admin/comments', { params });
  return response.data;
};
