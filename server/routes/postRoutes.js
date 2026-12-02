const express = require('express');
const router = express.Router();
const {
  createPost,
  getPublishedPosts,
  getPostsByAuthor,
  getPostById,
  getMyPosts,
  getAllPostsAdmin,
  updatePost,
  deletePost,
} = require('../controllers/postController');
const {
  addComment,
  getPostComments,
} = require('../controllers/commentController');
const { protect, admin } = require('../middleware/authMiddleware');

// 1. Author's own posts
router.get('/my-posts', protect, getMyPosts);

// 2. Admin management route: Get all posts across the system
router.get('/admin/all', protect, admin, getAllPostsAdmin);

// 3. Posts by specific author (Public: published posts only)
router.get('/author/:authorId', getPostsByAuthor);

// 4. Nested Comment Routes for a Blog Post
router.route('/:postId/comments')
  .get(getPostComments)
  .post(protect, addComment);

// 5. Public list & Author create routes
router.route('/')
  .get(getPublishedPosts)
  .post(protect, createPost);

// 6. Single post routes (View, Edit, Delete)
router.route('/:id')
  .get(getPostById)
  .put(protect, updatePost)
  .delete(protect, deletePost);

module.exports = router;
