const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAllUsers,
  updateUserRole,
  deleteUser,
  getAllComments,
} = require('../controllers/adminController');
const { deleteComment } = require('../controllers/commentController');
const { getAllPostsAdmin } = require('../controllers/postController');
const { protect, admin } = require('../middleware/authMiddleware');

// Protect ALL admin routes with both protect and admin middleware
router.use(protect, admin);

// 1. Dashboard statistics
router.get('/stats', getDashboardStats);

// 2. User management routes
router.route('/users')
  .get(getAllUsers);

router.route('/users/:id')
  .delete(deleteUser);

router.route('/users/:id/role')
  .put(updateUserRole);

// 3. Blog post management route
router.get('/posts', getAllPostsAdmin);

// 4. Comment management & moderation routes
router.get('/comments', getAllComments);
router.delete('/comments/:id', deleteComment);

module.exports = router;
