import API from './api';

export const getPosts = async (params = {}) => {
  const response = await API.get('/posts', { params });
  return response.data;
};

export const getPostById = async (id) => {
  const response = await API.get(`/posts/${id}`);
  return response.data;
};

export const getPostsByAuthor = async (authorId, params = {}) => {
  const response = await API.get(`/posts/author/${authorId}`, { params });
  return response.data;
};

export const getMyPosts = async (params = {}) => {
  const response = await API.get('/posts/my-posts', { params });
  return response.data;
};

export const createPost = async (postData) => {
  const response = await API.post('/posts', postData);
  return response.data;
};

export const updatePost = async (id, postData) => {
  const response = await API.put(`/posts/${id}`, postData);
  return response.data;
};

export const deletePost = async (id) => {
  const response = await API.delete(`/posts/${id}`);
  return response.data;
};
