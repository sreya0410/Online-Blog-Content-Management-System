const mongoose = require('mongoose');
const User = require('../models/User');
const BlogPost = require('../models/BlogPost');
const Comment = require('../models/Comment');
const Category = require('../models/Category');

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/admin/stats
 * @access  Private (Admin only)
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalPosts,
      publishedPosts,
      draftPosts,
      totalComments,
      totalCategories,
    ] = await Promise.all([
      User.countDocuments(),
      BlogPost.countDocuments(),
      BlogPost.countDocuments({ status: 'published' }),
      BlogPost.countDocuments({ status: 'draft' }),
      Comment.countDocuments(),
      Category.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        posts: {
          total: totalPosts,
          published: publishedPosts,
          drafts: draftPosts,
        },
        totalComments,
        totalCategories,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all registered users with pagination
 * @route   GET /api/admin/users
 * @access  Private (Admin only)
 */
const getAllUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const total = await User.countDocuments();
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: users.length,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit) || 1,
      },
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a user's role (promote/demote)
 * @route   PUT /api/admin/users/:id/role
 * @access  Private (Admin only)
 */
const updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format',
      });
    }

    if (!role || !['user', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be either "user" or "admin"',
      });
    }

    // Security check: Prevent admin from demoting their own account
    if (req.user._id.toString() === id && role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Security error: You cannot demote your own administrator account',
      });
    }

    const user = await User.findById(id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    user.role = role;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User role successfully updated to ${role}`,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a user account and associated content
 * @route   DELETE /api/admin/users/:id
 * @access  Private (Admin only)
 */
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format',
      });
    }

    // Security check: Prevent admin from deleting their own account
    if (req.user._id.toString() === id) {
      return res.status(400).json({
        success: false,
        message: 'Security error: You cannot delete your own administrator account',
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Cascade delete: remove user's posts and comments
    await BlogPost.deleteMany({ author: id });
    await Comment.deleteMany({ user: id });
    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: 'User account and associated content deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all comments across the platform (for moderation)
 * @route   GET /api/admin/comments
 * @access  Private (Admin only)
 */
const getAllComments = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 15;
    const skip = (page - 1) * limit;

    const total = await Comment.countDocuments();
    const comments = await Comment.find()
      .populate('user', 'name email profile.avatarUrl')
      .populate('post', 'title status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: comments.length,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit) || 1,
      },
      data: comments,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  updateUserRole,
  deleteUser,
  getAllComments,
};
