import API from './api';

export const register = async (userData) => {
  const response = await API.post('/auth/register', userData);
  return response.data;
};

export const login = async (credentials) => {
  const response = await API.post('/auth/login', credentials);
  return response.data;
};

export const logout = async () => {
  try {
    await API.post('/auth/logout');
  } catch (err) {
    // Graceful logout even if backend is offline
  }
};

export const getProfile = async () => {
  const response = await API.get('/auth/profile');
  return response.data;
};

export const updateProfile = async (profileData) => {
  const response = await API.put('/auth/profile', profileData);
  return response.data;
};

export const forgotPassword = async (email) => {
  const response = await API.post('/auth/forgot-password', { email });
  return response.data;
};

export const resetPassword = async (token, password) => {
  const response = await API.put(`/auth/reset-password/${token}`, { password });
  return response.data;
};
