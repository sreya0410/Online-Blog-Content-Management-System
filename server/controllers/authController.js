const crypto = require('crypto');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const sendEmail = require('../utils/sendEmail');

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, bio, avatarUrl } = req.body;

    // 1. Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long',
      });
    }

    // 2. Check for duplicate email
    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'A user with this email already exists',
      });
    }

    // 3. Create user (Security: strictly enforce role = 'user', ignore any input role)
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password, // Password hashing is handled automatically by Mongoose pre-save hook
      role: 'user', // NEVER allow users to register themselves as administrators
      profile: {
        bio: bio || '',
        avatarUrl: avatarUrl || undefined,
      },
    });

    // 4. Return user data (without password) and JWT token
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile,
        createdAt: user.createdAt,
      },
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user & get token (Login)
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // 1. Validate inputs
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password',
      });
    }

    // 2. Check for user by email (Explicitly select '+password' because password has select: false in schema)
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // 3. Verify password
    const isPasswordMatch = await user.matchPassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // 4. Return authenticated user data and JWT token (password hash excluded)
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile,
        createdAt: user.createdAt,
      },
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current logged in user's profile
 * @route   GET /api/auth/profile
 * @access  Private (Requires JWT token)
 */
const getUserProfile = async (req, res, next) => {
  try {
    // req.user is already populated by the protect middleware without the password field
    res.status(200).json({
      success: true,
      data: req.user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update current logged in user's profile
 * @route   PUT /api/auth/profile
 * @access  Private (Requires JWT token)
 */
const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Update basic fields if provided
    if (req.body.name) user.name = req.body.name;
    if (req.body.bio !== undefined) user.profile.bio = req.body.bio;
    if (req.body.avatarUrl !== undefined) user.profile.avatarUrl = req.body.avatarUrl;

    // Update password if provided (triggers pre-save bcrypt hash)
    if (req.body.password) {
      if (req.body.password.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'Password must be at least 6 characters long',
        });
      }
      user.password = req.body.password;
    }

    // Security: Do NOT allow users to change their own role to 'admin'
    // Any `role` field sent in req.body is intentionally ignored

    const updatedUser = await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        profile: updatedUser.profile,
        updatedAt: updatedUser.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Logout user / clear session
 * @route   POST /api/auth/logout
 * @access  Public
 */
const logoutUser = (req, res) => {
  res.status(200).json({
    success: true,
    message: 'User logged out successfully. Token discarded on client side.',
  });
};

/**
 * @desc    Request password reset link via email
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your email address',
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address',
      });
    }

    // Security: Always return the same generic message whether the email exists or not
    const genericResponse = {
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent.',
    };

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    if (!user) {
      return res.status(200).json(genericResponse);
    }

    // Generate raw token (sent via email) and store hashed token + expiry in DB
    const resetToken = user.getResetPasswordToken();
    await user.save({ validateBeforeSave: false });

    const rawClientUrl = (process.env.CLIENT_URL || 'http://localhost:3000').split(',')[0].trim();
    const clientUrl = rawClientUrl.replace(/\/+$/, '');
    const resetUrl = `${clientUrl}/reset-password/${resetToken}`;

    const messageText =
      `You requested a password reset for your Online Blog CMS account.\n\n` +
      `Please click the link below (or paste it into your browser) to create a new password. ` +
      `This link expires in 15 minutes:\n\n${resetUrl}\n\n` +
      `If you did not request this, please ignore this email.`;

    const messageHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
        <h2 style="color: #0f172a; margin-bottom: 12px;">Reset Your Password</h2>
        <p style="color: #475569; line-height: 1.6;">
          You requested a password reset for your <strong>Online Blog CMS</strong> account.
          Click the button below to choose a new password. This link is valid for <strong>15 minutes</strong>.
        </p>
        <div style="margin: 24px 0;">
          <a href="${resetUrl}" style="background-color: #6366f1; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">
            Reset Password
          </a>
        </div>
        <p style="color: #64748b; font-size: 13px; line-height: 1.5;">
          If the button does not work, copy and paste this URL into your browser:<br />
          <a href="${resetUrl}" style="color: #6366f1;">${resetUrl}</a>
        </p>
        <p style="color: #94a3b8; font-size: 12px; margin-top: 20px;">
          If you did not request a password reset, you can safely ignore this email.
        </p>
      </div>
    `;

    try {
      await sendEmail({
        to: user.email,
        subject: 'Password Reset Request - Online Blog CMS',
        text: messageText,
        html: messageHtml,
      });

      return res.status(200).json(genericResponse);
    } catch (emailError) {
      // Clear reset token fields if sending email failed
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });

      console.error('Password reset email error:', emailError.message);
      return res.status(500).json({
        success: false,
        message: 'Unable to send reset email right now. Please try again later.',
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reset password using token from email link
 * @route   PUT /api/auth/reset-password/:token
 * @access  Public
 */
const resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!token || !token.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Password reset token is required',
      });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long',
      });
    }

    // Hash the incoming raw token to compare against stored hash
    const hashedToken = crypto
      .createHash('sha256')
      .update(token.trim())
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    }).select('+resetPasswordToken +resetPasswordExpire');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Password reset link is invalid or has expired.',
      });
    }

    // Update password (pre-save hook will hash it with bcrypt)
    user.password = password;
    // Invalidate reset token immediately after successful use
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successful. You can now log in with your new password.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  logoutUser,
  forgotPassword,
  resetPassword,
};
