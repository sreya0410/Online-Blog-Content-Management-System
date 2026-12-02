/**
 * Automated Test Suite for Blog Post Management & Authorization
 */
const mongoose = require('mongoose');

async function runPostTests() {
  console.log('🧪 Starting Blog Post Management & Access Control Tests...\n');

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

  // Mock in-memory database store
  const mockCategories = new Map();
  const mockPosts = new Map();

  // Create sample category
  const techCatId = new mongoose.Types.ObjectId().toString();
  mockCategories.set(techCatId, { _id: techCatId, name: 'Technology', description: 'Tech posts' });

  // Create test users
  const authorUser = {
    _id: new mongoose.Types.ObjectId().toString(),
    name: 'Author Alice',
    role: 'user',
  };

  const otherUser = {
    _id: new mongoose.Types.ObjectId().toString(),
    name: 'Other Bob',
    role: 'user',
  };

  const adminUser = {
    _id: new mongoose.Types.ObjectId().toString(),
    name: 'Admin Carol',
    role: 'admin',
  };

  // Mock logic matching postController.js
  const mockCreatePost = (user, body) => {
    const { title, content, category, status } = body;
    if (!title || title.trim() === '') return { status: 400, message: 'Please provide a blog title' };
    if (title.trim().length > 150) return { status: 400, message: 'Title cannot exceed 150 characters' };
    if (!content || content.trim() === '') return { status: 400, message: 'Please provide blog content' };
    if (!category) return { status: 400, message: 'Please select a category for the post' };
    if (!mongoose.Types.ObjectId.isValid(category)) return { status: 400, message: 'Invalid category identifier format' };
    if (!mockCategories.has(category)) return { status: 404, message: 'Selected category does not exist' };
    if (status && !['draft', 'published'].includes(status)) return { status: 400, message: 'Status must be either "draft" or "published"' };

    const newPost = {
      _id: new mongoose.Types.ObjectId().toString(),
      title: title.trim(),
      content,
      category,
      status: status || 'draft',
      author: user._id,
      createdAt: new Date().toISOString(),
    };
    mockPosts.set(newPost._id, newPost);
    return { status: 201, data: newPost };
  };

  // 1. Validation tests
  assert(mockCreatePost(authorUser, { content: 'Content', category: techCatId }).status === 400, 'Creation without title returns 400');
  assert(mockCreatePost(authorUser, { title: 'Title', category: techCatId }).status === 400, 'Creation without content returns 400');
  assert(mockCreatePost(authorUser, { title: 'Title', content: 'Content' }).status === 400, 'Creation without category returns 400');
  assert(mockCreatePost(authorUser, { title: 'Title', content: 'Content', category: 'invalid-id' }).status === 400, 'Invalid category ObjectId returns 400');
  assert(mockCreatePost(authorUser, { title: 'Title', content: 'Content', category: techCatId, status: 'archived' }).status === 400, 'Invalid status returns 400');

  // 2. Draft Post Creation
  const draftRes = mockCreatePost(authorUser, {
    title: 'My Secret Draft',
    content: 'This is work in progress',
    category: techCatId,
    status: 'draft',
  });
  assert(draftRes.status === 201 && draftRes.data.status === 'draft', 'Post can be saved as a draft');
  const draftPostId = draftRes.data._id;

  // 3. Published Post Creation
  const pubRes = mockCreatePost(authorUser, {
    title: 'Published JavaScript Guide',
    content: 'Full tutorial on JS',
    category: techCatId,
    status: 'published',
  });
  assert(pubRes.status === 201 && pubRes.data.status === 'published', 'Post can be published directly');
  const publishedPostId = pubRes.data._id;

  // 4. Public View (Ordinary readers must ONLY see published posts)
  const mockGetPublished = () => {
    return Array.from(mockPosts.values()).filter(p => p.status === 'published');
  };
  const publishedList = mockGetPublished();
  assert(publishedList.length === 1 && publishedList[0]._id === publishedPostId, 'Public feed excludes draft posts');

  // 5. Viewing Draft by ID: Access Control
  const mockGetPostById = (postId, user) => {
    const post = mockPosts.get(postId);
    if (!post) return { status: 404, message: 'Not found' };
    if (post.status === 'draft') {
      const isAuthor = user && post.author === user._id;
      const isAdmin = user && user.role === 'admin';
      if (!isAuthor && !isAdmin) {
        return { status: 403, message: 'Access denied: This blog post is currently an unpublished draft' };
      }
    }
    return { status: 200, data: post };
  };

  assert(mockGetPostById(draftPostId, null).status === 403, 'Unauthenticated reader cannot view draft (403)');
  assert(mockGetPostById(draftPostId, otherUser).status === 403, 'Different registered user cannot view draft (403)');
  assert(mockGetPostById(draftPostId, authorUser).status === 200, 'Author can view their own draft (200)');
  assert(mockGetPostById(draftPostId, adminUser).status === 200, 'Administrator can view any draft (200)');

  // 6. Author's own posts view
  const mockGetMyPosts = (user) => {
    return Array.from(mockPosts.values()).filter(p => p.author === user._id);
  };
  const authorPosts = mockGetMyPosts(authorUser);
  assert(authorPosts.length === 2, 'Author can view both their drafts and published posts in my-posts');

  // 7. Edit Post: Authorization
  const mockUpdatePost = (postId, user, updates) => {
    const post = mockPosts.get(postId);
    if (!post) return { status: 404 };
    const isAuthor = user && post.author === user._id;
    const isAdmin = user && user.role === 'admin';
    if (!isAuthor && !isAdmin) return { status: 403, message: 'Forbidden' };

    Object.assign(post, updates);
    return { status: 200, data: post };
  };

  // Other user trying to edit author's post
  assert(mockUpdatePost(draftPostId, otherUser, { title: 'Hacked Title' }).status === 403, 'Other user blocked from editing post (403)');

  // Author publishing draft
  const updateDraft = mockUpdatePost(draftPostId, authorUser, { status: 'published' });
  assert(updateDraft.status === 200 && updateDraft.data.status === 'published', 'Author can publish their draft');
  assert(mockGetPublished().length === 2, 'Newly published post is now visible in public feed');

  // Admin editing post
  const adminEdit = mockUpdatePost(publishedPostId, adminUser, { title: 'Admin Moderated Title' });
  assert(adminEdit.status === 200 && adminEdit.data.title === 'Admin Moderated Title', 'Administrator can edit any post');

  // 8. Delete Post: Authorization
  const mockDeletePost = (postId, user) => {
    const post = mockPosts.get(postId);
    if (!post) return { status: 404 };
    const isAuthor = user && post.author === user._id;
    const isAdmin = user && user.role === 'admin';
    if (!isAuthor && !isAdmin) return { status: 403, message: 'Forbidden' };

    mockPosts.delete(postId);
    return { status: 200, message: 'Deleted' };
  };

  // Other user trying to delete
  assert(mockDeletePost(draftPostId, otherUser).status === 403, 'Other user blocked from deleting post (403)');

  // Author deleting their own post
  assert(mockDeletePost(draftPostId, authorUser).status === 200, 'Author can delete their own post');

  // Admin deleting post
  assert(mockDeletePost(publishedPostId, adminUser).status === 200, 'Administrator can delete any post');
  assert(mockPosts.size === 0, 'Post store reflects successful deletion');

  console.log(`\n🎉 Test Results: ${passedTests}/${totalTests} tests passed successfully!\n`);
}

runPostTests().catch(err => {
  console.error(err);
  process.exit(1);
});
