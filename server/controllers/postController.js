const mongoose = require('mongoose');
const BlogPost = require('../models/BlogPost');
const Category = require('../models/Category');
const Comment = require('../models/Comment');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * @desc    Create a new blog post
 * @route   POST /api/posts
 * @access  Private (Logged-in authors/admins)
 */
const createPost = async (req, res, next) => {
  try {
    const { title, content, category, coverImageUrl, status } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({ success: false, message: 'Please provide a blog title' });
    }
    if (title.trim().length > 150) {
      return res.status(400).json({ success: false, message: 'Title cannot exceed 150 characters' });
    }
    if (!content || content.trim() === '') {
      return res.status(400).json({ success: false, message: 'Please provide blog content' });
    }
    if (!category) {
      return res.status(400).json({ success: false, message: 'Please select a category for the post' });
    }
    if (!mongoose.Types.ObjectId.isValid(category)) {
      return res.status(400).json({ success: false, message: 'Invalid category identifier format' });
    }

    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(404).json({ success: false, message: 'Selected category does not exist' });
    }

    let postStatus = 'draft';
    if (status) {
      if (!['draft', 'published'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Status must be either "draft" or "published"' });
      }
      postStatus = status;
    }

    const post = await BlogPost.create({
      title: title.trim(),
      content,
      category,
      coverImageUrl: coverImageUrl || '',
      status: postStatus,
      author: req.user._id,
    });

    const populatedPost = await BlogPost.findById(post._id)
      .populate('author', 'name email profile.avatarUrl')
      .populate('category', 'name description');

    res.status(201).json({
      success: true,
      message: postStatus === 'published' ? 'Blog post published successfully' : 'Blog post saved as draft',
      data: populatedPost,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all published blog posts (supports search, category filter, author filter, pagination)
 * @route   GET /api/posts
 * @access  Public
 */
const getPublishedPosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    // Ordinary readers must ONLY see published posts
    const query = { status: 'published' };

    // Filter by Category ID
    if (req.query.category && mongoose.Types.ObjectId.isValid(req.query.category)) {
      query.category = req.query.category;
    }

    // Filter by Author ID
    if (req.query.author && mongoose.Types.ObjectId.isValid(req.query.author)) {
      query.author = req.query.author;
    }

    // Search keyword in title or content (escape regex metacharacters)
    if (req.query.search && req.query.search.trim()) {
      const escapedSearch = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const searchRegex = new RegExp(escapedSearch, 'i');
      query.$or = [{ title: searchRegex }, { content: searchRegex }];
    }

    const total = await BlogPost.countDocuments(query);

    const posts = await BlogPost.find(query)
      .populate('author', 'name email profile.avatarUrl')
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: posts.length,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit) || 1,
      },
      data: posts,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get posts by a particular author (Public view: published posts only)
 * @route   GET /api/posts/author/:authorId
 * @access  Public
 */
const getPostsByAuthor = async (req, res, next) => {
  try {
    const { authorId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(authorId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid author ID format',
      });
    }

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const query = { author: authorId, status: 'published' };
    const total = await BlogPost.countDocuments(query);

    const posts = await BlogPost.find(query)
      .populate('author', 'name email profile.avatarUrl')
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: posts.length,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit) || 1,
      },
      data: posts,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single blog post by ID
 * @route   GET /api/posts/:id
 * @access  Public (if published) / Private (if draft)
 */
const getPostById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid blog post ID format',
      });
    }

    const post = await BlogPost.findById(id)
      .populate('author', 'name email profile.avatarUrl')
      .populate('category', 'name description');

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found',
      });
    }

    // Access Control for Draft Posts:
    // If post is draft, only author or admin may view
    if (post.status === 'draft') {
      let currentUserId = null;
      let currentUserRole = null;

      if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
          const token = req.headers.authorization.split(' ')[1];
          const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_for_dev_only');
          const user = await User.findById(decoded.id).select('role');
          if (user) {
            currentUserId = user._id.toString();
            currentUserRole = user.role;
          }
        } catch (err) {
          // Token invalid
        }
      }

      const isAuthor = currentUserId && post.author._id.toString() === currentUserId;
      const isAdmin = currentUserRole === 'admin';

      if (!isAuthor && !isAdmin) {
        return res.status(403).json({
          success: false,
          message: 'Access denied: This blog post is currently an unpublished draft',
        });
      }
    }

    res.status(200).json({
      success: true,
      data: post,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get author's own posts (both published and drafts)
 * @route   GET /api/posts/my-posts
 * @access  Private (Logged-in user)
 */
const getMyPosts = async (req, res, next) => {
  try {
    const query = { author: req.user._id };

    if (req.query.status && ['draft', 'published'].includes(req.query.status)) {
      query.status = req.query.status;
    }

    const posts = await BlogPost.find(query)
      .populate('category', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: posts.length,
      data: posts,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all posts across the system for Admin
 * @route   GET /api/posts/admin/all
 * @access  Private (Admin only)
 */
const getAllPostsAdmin = async (req, res, next) => {
  try {
    const query = {};
    if (req.query.status && ['draft', 'published'].includes(req.query.status)) {
      query.status = req.query.status;
    }

    const posts = await BlogPost.find(query)
      .populate('author', 'name email')
      .populate('category', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: posts.length,
      data: posts,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a blog post
 * @route   PUT /api/posts/:id
 * @access  Private (Only author or admin)
 */
const updatePost = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog post ID format' });
    }

    const post = await BlogPost.findById(id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Blog post not found' });
    }

    const isAuthor = post.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isAuthor && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You are not authorized to edit this blog post',
      });
    }

    if (req.body.title !== undefined) {
      if (req.body.title.trim() === '') {
        return res.status(400).json({ success: false, message: 'Title cannot be empty' });
      }
      if (req.body.title.trim().length > 150) {
        return res.status(400).json({ success: false, message: 'Title cannot exceed 150 characters' });
      }
      post.title = req.body.title.trim();
    }

    if (req.body.content !== undefined) {
      if (req.body.content.trim() === '') {
        return res.status(400).json({ success: false, message: 'Content cannot be empty' });
      }
      post.content = req.body.content;
    }

    if (req.body.category !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(req.body.category)) {
        return res.status(400).json({ success: false, message: 'Invalid category identifier' });
      }
      const categoryExists = await Category.findById(req.body.category);
      if (!categoryExists) {
        return res.status(404).json({ success: false, message: 'Selected category does not exist' });
      }
      post.category = req.body.category;
    }

    if (req.body.coverImageUrl !== undefined) {
      post.coverImageUrl = req.body.coverImageUrl;
    }

    if (req.body.status !== undefined) {
      if (!['draft', 'published'].includes(req.body.status)) {
        return res.status(400).json({
          success: false,
          message: 'Status must be either "draft" or "published"',
        });
      }
      post.status = req.body.status;
    }

    const updatedPost = await post.save();

    const populatedPost = await BlogPost.findById(updatedPost._id)
      .populate('author', 'name email profile.avatarUrl')
      .populate('category', 'name description');

    res.status(200).json({
      success: true,
      message: 'Blog post updated successfully',
      data: populatedPost,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a blog post
 * @route   DELETE /api/posts/:id
 * @access  Private (Only author or admin)
 */
const deletePost = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog post ID format' });
    }

    const post = await BlogPost.findById(id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Blog post not found' });
    }

    const isAuthor = post.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isAuthor && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You are not authorized to delete this blog post',
      });
    }

    await Comment.deleteMany({ post: post._id });
    await post.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Blog post and associated comments deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPost,
  getPublishedPosts,
  getPostsByAuthor,
  getPostById,
  getMyPosts,
  getAllPostsAdmin,
  updatePost,
  deletePost,
};
