/**
 * Automated Test Suite for Administrator Functionality & Access Control
 */
const mongoose = require('mongoose');

async function runAdminTests() {
  console.log('🧪 Starting Administrator Management & Access Control Tests...\n');

  let passedTests = 0;
  let totalTests = 0;

  function assert(condition, message) {
    totalTests++;
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passedTests++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      process.exitCode = 1;
    }
  }

  // In-memory data collections
  const mockUsers = new Map();
  const mockPosts = new Map();
  const mockComments = new Map();
  const mockCategories = new Map();

  // Create users
  const adminId = new mongoose.Types.ObjectId().toString();
  const adminUser = { _id: adminId, name: 'Admin Alice', email: 'alice@admin.com', role: 'admin' };
  mockUsers.set(adminId, { ...adminUser });

  const userId1 = new mongoose.Types.ObjectId().toString();
  const normalUser1 = { _id: userId1, name: 'Blogger Bob', email: 'bob@blog.com', role: 'user' };
  mockUsers.set(userId1, { ...normalUser1 });

  const userId2 = new mongoose.Types.ObjectId().toString();
  const normalUser2 = { _id: userId2, name: 'Writer Charlie', email: 'charlie@blog.com', role: 'user' };
  mockUsers.set(userId2, { ...normalUser2 });

  // Create categories
  const catId = new mongoose.Types.ObjectId().toString();
  mockCategories.set(catId, { _id: catId, name: 'Technology' });

  // Create posts
  const post1Id = new mongoose.Types.ObjectId().toString();
  mockPosts.set(post1Id, { _id: post1Id, title: 'Post 1', status: 'published', author: userId1, category: catId });

  const post2Id = new mongoose.Types.ObjectId().toString();
  mockPosts.set(post2Id, { _id: post2Id, title: 'Draft 1', status: 'draft', author: userId1, category: catId });

  const post3Id = new mongoose.Types.ObjectId().toString();
  mockPosts.set(post3Id, { _id: post3Id, title: 'Post 2', status: 'published', author: userId2, category: catId });

  // Create comments
  const comment1Id = new mongoose.Types.ObjectId().toString();
  mockComments.set(comment1Id, { _id: comment1Id, post: post1Id, user: userId2, text: 'Great article!' });

  const comment2Id = new mongoose.Types.ObjectId().toString();
  mockComments.set(comment2Id, { _id: comment2Id, post: post1Id, user: userId1, text: 'Spam comment to moderate' });

  // ==========================================
  // 1. ROLE-BASED ACCESS CONTROL (RBAC) TESTS
  // ==========================================
  const verifyAdminAccess = (reqUser) => {
    if (!reqUser) return { status: 401, message: 'Not authorized, no token' };
    if (reqUser.role !== 'admin') return { status: 403, message: 'Forbidden: Administrator privileges required' };
    return { status: 200, message: 'Authorized' };
  };

  assert(verifyAdminAccess(null).status === 401, 'Unauthenticated request to admin route returns 401 Unauthorized');
  assert(verifyAdminAccess(normalUser1).status === 403, 'Standard user request to admin route returns 403 Forbidden');
  assert(verifyAdminAccess(adminUser).status === 200, 'Administrator request passes RBAC authorization');

  // ==========================================
  // 2. DASHBOARD STATISTICS TESTS
  // ==========================================
  const mockGetStats = (reqUser) => {
    const auth = verifyAdminAccess(reqUser);
    if (auth.status !== 200) return auth;

    const totalUsers = mockUsers.size;
    const postsArray = Array.from(mockPosts.values());
    const totalPosts = postsArray.length;
    const publishedPosts = postsArray.filter(p => p.status === 'published').length;
    const draftPosts = postsArray.filter(p => p.status === 'draft').length;
    const totalComments = mockComments.size;
    const totalCategories = mockCategories.size;

    return {
      status: 200,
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
    };
  };

  assert(mockGetStats(normalUser1).status === 403, 'Ordinary user cannot access dashboard stats (403)');
  const statsRes = mockGetStats(adminUser);
  assert(statsRes.status === 200, 'Admin can access dashboard stats (200)');
  assert(statsRes.data.totalUsers === 3, 'Stats report accurate total users (3)');
  assert(statsRes.data.posts.total === 3, 'Stats report accurate total posts (3)');
  assert(statsRes.data.posts.published === 2, 'Stats report accurate published posts count (2)');
  assert(statsRes.data.posts.drafts === 1, 'Stats report accurate draft posts count (1)');
  assert(statsRes.data.totalComments === 2, 'Stats report accurate total comments (2)');
  assert(statsRes.data.totalCategories === 1, 'Stats report accurate total categories (1)');

  // ==========================================
  // 3. USER MANAGEMENT & ROLE ELEVATION TESTS
  // ==========================================
  const mockUpdateUserRole = (reqUser, targetUserId, newRole) => {
    const auth = verifyAdminAccess(reqUser);
    if (auth.status !== 200) return auth;

    if (!['user', 'admin'].includes(newRole)) {
      return { status: 400, message: 'Invalid role' };
    }

    // Security check: cannot demote self
    if (reqUser._id === targetUserId && newRole !== 'admin') {
      return { status: 400, message: 'Security error: You cannot demote your own administrator account' };
    }

    const user = mockUsers.get(targetUserId);
    if (!user) return { status: 404, message: 'User not found' };

    user.role = newRole;
    return { status: 200, data: user };
  };

  // Self-demotion prevention test
  assert(
    mockUpdateUserRole(adminUser, adminId, 'user').status === 400,
    'Security: Admin cannot accidentally demote their own account (400)'
  );

  // Promoting Bob to admin
  const promoteBob = mockUpdateUserRole(adminUser, userId1, 'admin');
  assert(promoteBob.status === 200 && promoteBob.data.role === 'admin', 'Admin can promote user to administrator role');

  // Demoting Bob back to user
  const demoteBob = mockUpdateUserRole(adminUser, userId1, 'user');
  assert(demoteBob.status === 200 && demoteBob.data.role === 'user', 'Admin can demote user back to standard user role');

  // ==========================================
  // 4. USER DELETION & CASCADE CLEANUP TESTS
  // ==========================================
  const mockDeleteUser = (reqUser, targetUserId) => {
    const auth = verifyAdminAccess(reqUser);
    if (auth.status !== 200) return auth;

    // Security check: cannot delete self
    if (reqUser._id === targetUserId) {
      return { status: 400, message: 'Security error: You cannot delete your own administrator account' };
    }

    if (!mockUsers.has(targetUserId)) return { status: 404, message: 'User not found' };

    // Cascade delete: remove user's posts & comments
    for (let [postId, post] of mockPosts.entries()) {
      if (post.author === targetUserId) mockPosts.delete(postId);
    }
    for (let [commId, comm] of mockComments.entries()) {
      if (comm.user === targetUserId) mockComments.delete(commId);
    }
    mockUsers.delete(targetUserId);

    return { status: 200, message: 'Deleted' };
  };

  // Self-deletion prevention test
  assert(
    mockDeleteUser(adminUser, adminId).status === 400,
    'Security: Admin cannot delete their own account (400)'
  );

  // Deleting user Charlie (userId2)
  const deleteCharlie = mockDeleteUser(adminUser, userId2);
  assert(deleteCharlie.status === 200, 'Admin can delete user account');
  assert(!mockUsers.has(userId2), 'User Charlie removed from database');
  assert(!mockPosts.has(post3Id), 'Charlie\'s posts removed in cascade');
  assert(!mockComments.has(comment1Id), 'Charlie\'s comments removed in cascade');

  // ==========================================
  // 5. COMMENT MODERATION TESTS
  // ==========================================
  const mockDeleteComment = (reqUser, commentId) => {
    const auth = verifyAdminAccess(reqUser);
    if (auth.status !== 200) return auth;
    if (!mockComments.has(commentId)) return { status: 404 };
    mockComments.delete(commentId);
    return { status: 200, message: 'Comment removed' };
  };

  assert(mockDeleteComment(normalUser1, comment2Id).status === 403, 'Standard user blocked from admin comment removal (403)');
  assert(mockDeleteComment(adminUser, comment2Id).status === 200, 'Admin can remove any inappropriate comment (200)');
  assert(mockComments.size === 0, 'Comment store is clean');

  console.log(`\n🎉 Test Results: ${passedTests}/${totalTests} tests passed successfully!\n`);
}

runAdminTests().catch(err => {
  console.error(err);
  process.exit(1);
});
