const mongoose = require('mongoose');
const Comment = require('../models/Comment');
const BlogPost = require('../models/BlogPost');

/**
 * @desc    Add a comment to a blog post
 * @route   POST /api/posts/:postId/comments
 * @access  Private (Logged-in users)
 */
const addComment = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const { text } = req.body;

    // 1. Validate Post ID
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid blog post ID format',
      });
    }

    const post = await BlogPost.findById(postId);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found',
      });
    }

    // 2. Draft Check: ordinary users cannot comment on unpublished drafts
    if (post.status === 'draft') {
      const isAuthor = post.author.toString() === req.user._id.toString();
      const isAdmin = req.user.role === 'admin';
      if (!isAuthor && !isAdmin) {
        return res.status(403).json({
          success: false,
          message: 'Cannot comment on an unpublished draft post',
        });
      }
    }

    // 3. Validate Comment Text
    if (!text || text.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Comment text cannot be empty',
      });
    }

    if (text.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Comment text cannot exceed 1000 characters',
      });
    }

    // 4. Create Comment
    const comment = await Comment.create({
      post: postId,
      user: req.user._id,
      text: text.trim(),
    });

    const populatedComment = await Comment.findById(comment._id)
      .populate('user', 'name email profile.avatarUrl');

    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: populatedComment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all comments for a blog post
 * @route   GET /api/posts/:postId/comments
 * @access  Public
 */
const getPostComments = async (req, res, next) => {
  try {
    const { postId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid blog post ID format',
      });
    }

    const post = await BlogPost.findById(postId);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found',
      });
    }

    const comments = await Comment.find({ post: postId })
      .populate('user', 'name email profile.avatarUrl')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: comments.length,
      data: comments,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a comment
 * @route   DELETE /api/comments/:id
 * @access  Private (Comment author or Admin only)
 */
const deleteComment = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid comment ID format',
      });
    }

    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    // Authorization: User can delete their own comment; Administrator can delete any comment
    const isCommentAuthor = comment.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isCommentAuthor && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You are not authorized to delete this comment',
      });
    }

    await comment.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Comment removed successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addComment,
  getPostComments,
  deleteComment,
};
