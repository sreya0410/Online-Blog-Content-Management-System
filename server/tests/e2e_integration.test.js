/**
 * End-to-End Integration Test Suite (Real Express API + Real MongoDB Atlas)
 * Tests all 10 user flows + backend RBAC security enforcement + cleans up test records.
 */
const path = require('path');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const nodemailer = require('nodemailer');

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

// Capture outgoing password reset emails during E2E test without needing external SMTP credentials
let capturedResetEmail = null;
nodemailer.createTransport = () => ({
  sendMail: async (mailOptions) => {
    capturedResetEmail = mailOptions;
    return { messageId: 'e2e-mock-id' };
  },
});

if (!process.env.SMTP_HOST) process.env.SMTP_HOST = 'smtp.e2e.local';
if (!process.env.SMTP_USER) process.env.SMTP_USER = 'e2e-smtp-user';
if (!process.env.SMTP_PASS) process.env.SMTP_PASS = 'e2e-smtp-pass';

const authRoutes = require('../routes/authRoutes');
const postRoutes = require('../routes/postRoutes');
const categoryRoutes = require('../routes/categoryRoutes');
const commentRoutes = require('../routes/commentRoutes');
const adminRoutes = require('../routes/adminRoutes');
const { notFound, errorHandler } = require('../middleware/errorMiddleware');

const User = require('../models/User');
const BlogPost = require('../models/BlogPost');
const Category = require('../models/Category');
const Comment = require('../models/Comment');

const TEST_PORT = 5099;
const BASE_URL = `http://localhost:${TEST_PORT}/api`;

async function request(endpoint, { method = 'GET', token = null, body = null } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  return { status: res.status, data };
}

async function runE2E() {
  console.log('🚀 Starting End-to-End Real Express + MongoDB Integration Tests...\n');

  let passed = 0;
  let total = 0;

  function assert(condition, message) {
    total++;
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      process.exitCode = 1;
    }
  }

  // Track created IDs for cleanup
  const createdUserIds = [];
  const createdPostIds = [];
  const createdCategoryIds = [];
  const createdCommentIds = [];

  // Connect to real MongoDB
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
  console.log('✅ Connected to real MongoDB database.\n');

  // Spin up Express server on test port
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  app.use('/api/posts', postRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/comments', commentRoutes);
  app.use('/api/admin', adminRoutes);
  app.use(notFound);
  app.use(errorHandler);

  const server = await new Promise((resolve) => {
    const s = app.listen(TEST_PORT, () => resolve(s));
  });

  try {
    const suffix = Date.now();
    const userAEmail = `e2e_author_${suffix}@test.com`;
    const userBEmail = `e2e_reader_${suffix}@test.com`;

    // ====================================================
    // FLOW 1: Register and Log In (including security checks)
    // ====================================================
    console.log('--- Flow 1: Register & Log In ---');
    const regA = await request('/auth/register', {
      method: 'POST',
      body: {
        name: 'E2E Author',
        email: userAEmail,
        password: 'password123',
        role: 'admin', // Attempt privilege escalation!
      },
    });
    assert(regA.status === 201 && regA.data.success, 'User A registers successfully (201)');
    assert(regA.data.data.role === 'user', 'Backend blocks role escalation on registration (role is "user")');
    assert(!regA.data.data.password, 'Password hash is not exposed in registration response');
    createdUserIds.push(regA.data.data._id);

    const dupReg = await request('/auth/register', {
      method: 'POST',
      body: { name: 'Dup', email: userAEmail, password: 'password123' },
    });
    assert(dupReg.status === 400, 'Duplicate email registration rejected (400)');

    const loginA = await request('/auth/login', {
      method: 'POST',
      body: { email: userAEmail, password: 'password123' },
    });
    assert(loginA.status === 200 && loginA.data.token, 'User A logs in and receives JWT');
    const tokenA = loginA.data.token;

    const wrongPassLogin = await request('/auth/login', {
      method: 'POST',
      body: { email: userAEmail, password: 'wrongPassword999' },
    });
    assert(wrongPassLogin.status === 401, 'Incorrect password login rejected (401)');

    const regB = await request('/auth/register', {
      method: 'POST',
      body: { name: 'E2E Reader', email: userBEmail, password: 'password123' },
    });
    assert(regB.status === 201, 'User B registers successfully');
    createdUserIds.push(regB.data.data._id);
    const tokenB = regB.data.token;

    // ====================================================
    // FLOW 2: View and Update Profile
    // ====================================================
    console.log('\n--- Flow 2: View & Update Profile ---');
    const unauthProfile = await request('/auth/profile');
    assert(unauthProfile.status === 401, 'Unauthenticated profile access rejected (401)');

    const profileRes = await request('/auth/profile', { token: tokenA });
    assert(profileRes.status === 200 && profileRes.data.data.email === userAEmail, 'Authenticated user retrieves own profile');

    const updateProf = await request('/auth/profile', {
      method: 'PUT',
      token: tokenA,
      body: { name: 'E2E Author Updated', bio: 'Full-stack writer', role: 'admin' },
    });
    assert(updateProf.status === 200 && updateProf.data.data.name === 'E2E Author Updated', 'User updates profile name and bio');
    assert(updateProf.data.data.role === 'user', 'Backend ignores role tampering on profile update');

    // ====================================================
    // FLOW 9 & 10 (Part A): Admin Login & Category Management
    // ====================================================
    console.log('\n--- Flow 9 & 10: Admin Login & Category CRUD ---');
    const adminLogin = await request('/auth/login', {
      method: 'POST',
      body: {
        email: process.env.ADMIN_EMAIL || 'admin@blogcms.com',
        password: process.env.ADMIN_PASSWORD || 'Admin@12345',
      },
    });
    assert(adminLogin.status === 200 && adminLogin.data.data.role === 'admin', 'Admin logs in successfully');
    const adminToken = adminLogin.data.token;

    // Ordinary user blocked from creating category
    const userCreateCat = await request('/categories', {
      method: 'POST',
      token: tokenA,
      body: { name: `BlockedCat_${suffix}` },
    });
    assert(userCreateCat.status === 403, 'Ordinary user blocked from creating category (403)');

    // Admin creates category
    const adminCreateCat = await request('/categories', {
      method: 'POST',
      token: adminToken,
      body: { name: `E2E Topic ${suffix}`, description: 'Integration test category' },
    });
    assert(adminCreateCat.status === 201, 'Admin creates category (201)');
    const catId = adminCreateCat.data.data._id;
    createdCategoryIds.push(catId);

    // Admin updates category
    const adminUpdateCat = await request(`/categories/${catId}`, {
      method: 'PUT',
      token: adminToken,
      body: { name: `E2E Updated ${suffix}`, description: 'Updated desc' },
    });
    assert(adminUpdateCat.status === 200, 'Admin updates category (200)');

    // ====================================================
    // FLOW 3 & 4: Create, Edit, Save Draft, Publish & Delete Posts
    // ====================================================
    console.log('\n--- Flow 3 & 4: Create, Draft, Publish, Edit, Delete Posts ---');
    const createDraft = await request('/posts', {
      method: 'POST',
      token: tokenA,
      body: {
        title: `E2E Draft Post ${suffix}`,
        content: 'Detailed draft content about MERN integration.',
        category: catId,
        status: 'draft',
      },
    });
    assert(createDraft.status === 201 && createDraft.data.data.status === 'draft', 'Author creates draft post');
    const postId = createDraft.data.data._id;
    createdPostIds.push(postId);

    // Ordinary reader cannot see draft in public feed or by ID
    const publicFeedBefore = await request('/posts');
    assert(
      !publicFeedBefore.data.data.some((p) => p._id === postId),
      'Draft post is hidden from public published posts feed'
    );
    const readerViewDraft = await request(`/posts/${postId}`, { token: tokenB });
    assert(readerViewDraft.status === 403, 'Ordinary reader blocked from viewing draft post by ID (403)');

    // Author views own draft in my-posts
    const myPostsRes = await request('/posts/my-posts', { token: tokenA });
    assert(
      myPostsRes.status === 200 && myPostsRes.data.data.some((p) => p._id === postId),
      'Author sees own draft in /api/posts/my-posts'
    );

    // Other user blocked from editing
    const userBEdit = await request(`/posts/${postId}`, {
      method: 'PUT',
      token: tokenB,
      body: { title: 'Hijacked' },
    });
    assert(userBEdit.status === 403, 'Other user blocked from editing post (403)');

    // Author edits and publishes post
    const publishPost = await request(`/posts/${postId}`, {
      method: 'PUT',
      token: tokenA,
      body: { title: `E2E Published Post ${suffix}`, status: 'published' },
    });
    assert(publishPost.status === 200 && publishPost.data.data.status === 'published', 'Author updates and publishes post');

    // ====================================================
    // FLOW 5, 6, 7: View Published, Search & Category Filter
    // ====================================================
    console.log('\n--- Flow 5, 6 & 7: View Published, Search & Filter by Category ---');
    const viewSingle = await request(`/posts/${postId}`);
    assert(viewSingle.status === 200 && viewSingle.data.data.status === 'published', 'Public reader can view published post');

    const searchRes = await request(`/posts?search=${encodeURIComponent(String(suffix))}`);
    assert(
      searchRes.status === 200 && searchRes.data.data.some((p) => p._id === postId),
      'Search query finds matching published post'
    );

    const specialCharSearch = await request(`/posts?search=${encodeURIComponent('C++ (test) [v1]')}`);
    assert(specialCharSearch.status === 200, 'Search safely handles regex special characters like C++ and ()');

    const unknownRouteRes = await request('/does-not-exist-xyz');
    assert(unknownRouteRes.status === 404 && unknownRouteRes.data.success === false, 'Unknown API route handled with 404 JSON error');

    const invalidPostIdRes = await request('/posts/not-a-valid-id');
    assert(invalidPostIdRes.status === 400, 'Invalid ObjectId returns 400 error');

    const missingPostIdRes = await request(`/posts/${new mongoose.Types.ObjectId().toString()}`);
    assert(missingPostIdRes.status === 404, 'Nonexistent post ID returns 404 error');

    const dbPersistedPost = await BlogPost.findById(postId);
    assert(dbPersistedPost !== null && dbPersistedPost.status === 'published', 'Post persisted directly in MongoDB');

    const catFilterRes = await request(`/posts?category=${catId}`);
    assert(
      catFilterRes.status === 200 && catFilterRes.data.data.some((p) => p._id === postId),
      'Category filter returns matching published post'
    );

    // ====================================================
    // FLOW 8: Add & Delete Comments
    // ====================================================
    console.log('\n--- Flow 8: Add & Delete Comments ---');
    const addComm = await request(`/posts/${postId}/comments`, {
      method: 'POST',
      token: tokenB,
      body: { text: `Great E2E post ${suffix}!` },
    });
    assert(addComm.status === 201, 'Logged-in User B adds comment to published post');
    const commentId = addComm.data.data._id;
    createdCommentIds.push(commentId);

    const getComms = await request(`/posts/${postId}/comments`);
    assert(getComms.status === 200 && getComms.data.data.some((c) => c._id === commentId), 'Comments listed under post');

    // User A (not comment owner) blocked from deleting User B's comment
    const userADelComm = await request(`/comments/${commentId}`, { method: 'DELETE', token: tokenA });
    assert(userADelComm.status === 403, 'Non-owner user blocked from deleting another user\'s comment (403)');

    // Admin adds & moderates comment, or User B deletes own comment
    const addComm2 = await request(`/posts/${postId}/comments`, {
      method: 'POST',
      token: tokenA,
      body: { text: `Spam comment to moderate ${suffix}` },
    });
    const comment2Id = addComm2.data.data._id;
    createdCommentIds.push(comment2Id);

    // User B deletes their own comment
    const userBDelComm = await request(`/comments/${commentId}`, { method: 'DELETE', token: tokenB });
    assert(userBDelComm.status === 200, 'User B deletes own comment (200)');

    // ====================================================
    // FLOW 9 & 10 (Part B): Admin Dashboard, Moderation & User Mgmt
    // ====================================================
    console.log('\n--- Flow 9 & 10: Admin Dashboard Stats & Moderation ---');
    const userBlockedStats = await request('/admin/stats', { token: tokenA });
    assert(userBlockedStats.status === 403, 'Ordinary user blocked from /api/admin/stats (403)');

    const adminStats = await request('/admin/stats', { token: adminToken });
    assert(
      adminStats.status === 200 && typeof adminStats.data.data.totalUsers === 'number',
      'Admin retrieves live MongoDB dashboard statistics'
    );

    const adminUsers = await request('/admin/users', { token: adminToken });
    assert(adminUsers.status === 200 && adminUsers.data.data.length >= 2, 'Admin lists registered users');

    const adminPosts = await request('/admin/posts', { token: adminToken });
    assert(adminPosts.status === 200 && adminPosts.data.data.some((p) => p._id === postId), 'Admin views all posts');

    const adminComments = await request('/admin/comments', { token: adminToken });
    assert(adminComments.status === 200 && adminComments.data.data.some((c) => c._id === comment2Id), 'Admin views all comments');

    // Admin removes inappropriate comment
    const adminDelComment = await request(`/admin/comments/${comment2Id}`, { method: 'DELETE', token: adminToken });
    assert(adminDelComment.status === 200, 'Admin moderates and deletes comment');

    // Admin updates User B role to admin and back to user
    const promoteRes = await request(`/admin/users/${regB.data.data._id}/role`, {
      method: 'PUT',
      token: adminToken,
      body: { role: 'admin' },
    });
    assert(promoteRes.status === 200 && promoteRes.data.data.role === 'admin', 'Admin promotes user role');

    const demoteRes = await request(`/admin/users/${regB.data.data._id}/role`, {
      method: 'PUT',
      token: adminToken,
      body: { role: 'user' },
    });
    assert(demoteRes.status === 200 && demoteRes.data.data.role === 'user', 'Admin demotes user role');

    const selfDemote = await request(`/admin/users/${adminLogin.data.data._id}/role`, {
      method: 'PUT',
      token: adminToken,
      body: { role: 'user' },
    });
    assert(selfDemote.status === 400, 'Admin cannot demote own account (400)');

    const selfDelete = await request(`/admin/users/${adminLogin.data.data._id}`, {
      method: 'DELETE',
      token: adminToken,
    });
    assert(selfDelete.status === 400, 'Admin cannot delete own account (400)');

    const delInUseCat = await request(`/categories/${catId}`, { method: 'DELETE', token: adminToken });
    assert(delInUseCat.status === 400, 'Cannot delete category while posts reference it (400)');

    // Author deletes own post
    const delPost = await request(`/posts/${postId}`, { method: 'DELETE', token: tokenA });
    assert(delPost.status === 200, 'Author deletes own post');

    // ====================================================
    // FLOW 11: Forgot Password & Reset Password (Real MongoDB)
    // ====================================================
    console.log('\n--- Flow 11: Forgot Password & Reset Password ---');
    capturedResetEmail = null;
    const forgotUnreg = await request('/auth/forgot-password', {
      method: 'POST',
      body: { email: `nonexistent_${suffix}@test.com` },
    });
    assert(forgotUnreg.status === 200 && forgotUnreg.data.success, 'Unregistered email returns 200 generic message');
    assert(capturedResetEmail === null, 'No reset email sent for unregistered email');

    const forgotReg = await request('/auth/forgot-password', {
      method: 'POST',
      body: { email: userAEmail },
    });
    assert(forgotReg.status === 200 && forgotReg.data.success, 'Registered email returns 200 generic message');
    assert(forgotReg.data.message === forgotUnreg.data.message, 'Does not reveal whether email is registered');
    assert(capturedResetEmail !== null, 'Reset link email dispatched');

    const tokenMatch = capturedResetEmail.text.match(/\/reset-password\/([a-f0-9]+)/);
    const resetToken = tokenMatch ? tokenMatch[1] : '';
    assert(resetToken.length === 64, 'Reset email link includes secure 64-char token');

    const badReset = await request('/auth/reset-password/invalidtoken999', {
      method: 'PUT',
      body: { password: 'newPassword123' },
    });
    assert(badReset.status === 400, 'Invalid reset token rejected (400)');

    const goodReset = await request(`/auth/reset-password/${resetToken}`, {
      method: 'PUT',
      body: { password: 'updatedPassword456' },
    });
    assert(goodReset.status === 200 && goodReset.data.success, 'Valid reset token updates password in MongoDB');

    const reuseReset = await request(`/auth/reset-password/${resetToken}`, {
      method: 'PUT',
      body: { password: 'anotherPassword789' },
    });
    assert(reuseReset.status === 400, 'Used reset token is invalidated and cannot be reused (400)');

    const oldPassLogin = await request('/auth/login', {
      method: 'POST',
      body: { email: userAEmail, password: 'password123' },
    });
    assert(oldPassLogin.status === 401, 'Old password no longer works after reset (401)');

    const newPassLogin = await request('/auth/login', {
      method: 'POST',
      body: { email: userAEmail, password: 'updatedPassword456' },
    });
    assert(newPassLogin.status === 200 && Boolean(newPassLogin.data.token), 'User logs in with new password (200)');

    // Admin deletes test category (now unused)
    const delCat = await request(`/categories/${catId}`, { method: 'DELETE', token: adminToken });
    assert(delCat.status === 200, 'Admin deletes unused category');

    // Admin deletes test user B
    const delUserB = await request(`/admin/users/${regB.data.data._id}`, { method: 'DELETE', token: adminToken });
    assert(delUserB.status === 200, 'Admin deletes user account');

    console.log(`\n🎉 E2E Integration Results: ${passed}/${total} checks passed against real Express + MongoDB!\n`);
  } finally {
    // Cleanup any remaining test artifacts
    await Comment.deleteMany({ _id: { $in: createdCommentIds } });
    await BlogPost.deleteMany({ _id: { $in: createdPostIds } });
    await Category.deleteMany({ _id: { $in: createdCategoryIds } });
    await User.deleteMany({ _id: { $in: createdUserIds } });

    server.close();
    await mongoose.disconnect();
    console.log('🧹 Cleaned up temporary test data and disconnected from MongoDB.');
  }
}

runE2E().catch((err) => {
  console.error('E2E Test Error:', err);
  process.exit(1);
});
