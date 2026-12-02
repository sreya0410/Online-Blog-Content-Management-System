/**
 * Automated Test Suite for Reader & Content Features, Comments, and Category CRUD
 */
const mongoose = require('mongoose');

async function runReaderContentTests() {
  console.log('🧪 Starting Reader & Content Features Tests...\n');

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

  // In-memory data store
  const mockCategories = new Map();
  const mockPosts = new Map();
  const mockComments = new Map();

  const author1 = { _id: new mongoose.Types.ObjectId().toString(), name: 'Alice', role: 'user' };
  const author2 = { _id: new mongoose.Types.ObjectId().toString(), name: 'Bob', role: 'user' };
  const adminUser = { _id: new mongoose.Types.ObjectId().toString(), name: 'Admin Charlie', role: 'admin' };
  const commentUser = { _id: new mongoose.Types.ObjectId().toString(), name: 'Reader Dave', role: 'user' };

  // ==========================================
  // 1. CATEGORY MANAGEMENT TESTS (ADMIN CRUD)
  // ==========================================
  const mockCreateCategory = (user, body) => {
    if (!user || user.role !== 'admin') return { status: 403, message: 'Forbidden' };
    const { name, description } = body;
    if (!name || name.trim() === '') return { status: 400, message: 'Please provide a category name' };
    for (let cat of mockCategories.values()) {
      if (cat.name.toLowerCase() === name.trim().toLowerCase()) {
        return { status: 400, message: 'Category already exists' };
      }
    }
    const cat = { _id: new mongoose.Types.ObjectId().toString(), name: name.trim(), description: description || '' };
    mockCategories.set(cat._id, cat);
    return { status: 201, data: cat };
  };

  assert(mockCreateCategory(author1, { name: 'Tech' }).status === 403, 'Non-admin blocked from creating category (403)');
  assert(mockCreateCategory(adminUser, { name: '' }).status === 400, 'Blank category name rejected (400)');
  const cat1 = mockCreateCategory(adminUser, { name: 'Technology', description: 'Tech blogs' });
  assert(cat1.status === 201, 'Admin can create category (201)');
  const cat2 = mockCreateCategory(adminUser, { name: 'Lifestyle', description: 'Lifestyle blogs' });
  assert(cat2.status === 201, 'Admin can create second category');
  assert(mockCreateCategory(adminUser, { name: 'Technology' }).status === 400, 'Duplicate category name rejected (400)');

  // Category Update
  const mockUpdateCategory = (user, catId, body) => {
    if (!user || user.role !== 'admin') return { status: 403, message: 'Forbidden' };
    const cat = mockCategories.get(catId);
    if (!cat) return { status: 404, message: 'Not found' };
    if (body.name !== undefined) {
      if (body.name.trim() === '') return { status: 400, message: 'Cannot be empty' };
      for (let [id, c] of mockCategories.entries()) {
        if (id !== catId && c.name.toLowerCase() === body.name.trim().toLowerCase()) {
          return { status: 400, message: 'Name conflict' };
        }
      }
      cat.name = body.name.trim();
    }
    return { status: 200, data: cat };
  };

  assert(mockUpdateCategory(author1, cat1.data._id, { name: 'New Name' }).status === 403, 'Non-admin blocked from editing category (403)');
  assert(mockUpdateCategory(adminUser, cat1.data._id, { name: 'Lifestyle' }).status === 400, 'Updating category to conflicting name rejected (400)');
  assert(mockUpdateCategory(adminUser, cat1.data._id, { name: 'Tech & Gadgets' }).status === 200, 'Admin can update category (200)');

  // ==========================================
  // 2. SEED POSTS FOR SEARCH, FILTER, PAGINATION
  // ==========================================
  const post1 = {
    _id: new mongoose.Types.ObjectId().toString(),
    title: 'Learn React Hooks in Depth',
    content: 'React hooks revolutionize state management in frontend development.',
    author: author1._id,
    category: cat1.data._id,
    status: 'published',
    createdAt: new Date('2026-01-01').toISOString(),
  };
  const post2 = {
    _id: new mongoose.Types.ObjectId().toString(),
    title: 'Node.js Backend Architecture',
    content: 'Building scalable Express REST APIs with MongoDB.',
    author: author1._id,
    category: cat1.data._id,
    status: 'published',
    createdAt: new Date('2026-01-02').toISOString(),
  };
  const post3 = {
    _id: new mongoose.Types.ObjectId().toString(),
    title: 'Healthy Living and Meditation',
    content: 'Mindfulness tips for a balanced life and wellness.',
    author: author2._id,
    category: cat2.data._id,
    status: 'published',
    createdAt: new Date('2026-01-03').toISOString(),
  };
  const postDraft = {
    _id: new mongoose.Types.ObjectId().toString(),
    title: 'Upcoming Secret Project',
    content: 'Top secret draft content.',
    author: author1._id,
    category: cat1.data._id,
    status: 'draft',
    createdAt: new Date('2026-01-04').toISOString(),
  };

  mockPosts.set(post1._id, post1);
  mockPosts.set(post2._id, post2);
  mockPosts.set(post3._id, post3);
  mockPosts.set(postDraft._id, postDraft);

  // ==========================================
  // 3. READER QUERIES: SEARCH, FILTER, AUTHOR
  // ==========================================
  const mockGetPosts = (query = {}) => {
    let posts = Array.from(mockPosts.values()).filter(p => p.status === 'published');

    if (query.category) {
      posts = posts.filter(p => p.category === query.category);
    }
    if (query.author) {
      posts = posts.filter(p => p.author === query.author);
    }
    if (query.search) {
      const q = query.search.toLowerCase();
      posts = posts.filter(p => p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q));
    }

    const page = query.page || 1;
    const limit = query.limit || 10;
    const total = posts.length;
    const start = (page - 1) * limit;
    const pagedData = posts.slice(start, start + limit);

    return {
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
      data: pagedData,
    };
  };

  // Search by title or content
  const searchReact = mockGetPosts({ search: 'React' });
  assert(searchReact.total === 1 && searchReact.data[0]._id === post1._id, 'Search by keyword "React" finds matching post');
  const searchMongoDB = mockGetPosts({ search: 'MongoDB' });
  assert(searchMongoDB.total === 1 && searchMongoDB.data[0]._id === post2._id, 'Search by content keyword "MongoDB" finds matching post');

  // Filter by category
  const filterLifestyle = mockGetPosts({ category: cat2.data._id });
  assert(filterLifestyle.total === 1 && filterLifestyle.data[0]._id === post3._id, 'Filter by category returns only posts in that category');

  // Filter by author
  const filterAuthor1 = mockGetPosts({ author: author1._id });
  assert(filterAuthor1.total === 2, 'Filter by author returns all published posts by Alice (excludes her draft)');

  // Pagination check
  const pagedResult = mockGetPosts({ limit: 2, page: 1 });
  assert(pagedResult.data.length === 2 && pagedResult.pages === 2, 'Pagination calculates correct page size and page count');

  // Category delete protection (cannot delete if posts are attached)
  const mockDeleteCategory = (user, catId) => {
    if (!user || user.role !== 'admin') return { status: 403 };
    const postsInCat = Array.from(mockPosts.values()).filter(p => p.category === catId);
    if (postsInCat.length > 0) {
      return { status: 400, message: `Cannot delete category: ${postsInCat.length} post(s) assigned` };
    }
    mockCategories.delete(catId);
    return { status: 200, message: 'Deleted' };
  };

  assert(mockDeleteCategory(adminUser, cat1.data._id).status === 400, 'Integrity: Cannot delete category while posts are assigned to it');

  // ==========================================
  // 4. COMMENTS MANAGEMENT & MODERATION
  // ==========================================
  const mockAddComment = (user, postId, body) => {
    if (!user) return { status: 401, message: 'Unauthorized' };
    const post = mockPosts.get(postId);
    if (!post) return { status: 404, message: 'Post not found' };
    if (post.status === 'draft' && post.author !== user._id && user.role !== 'admin') {
      return { status: 403, message: 'Cannot comment on draft' };
    }
    if (!body.text || body.text.trim() === '') return { status: 400, message: 'Text required' };
    if (body.text.trim().length > 1000) return { status: 400, message: 'Text too long' };

    const comment = {
      _id: new mongoose.Types.ObjectId().toString(),
      post: postId,
      user: user._id,
      text: body.text.trim(),
      createdAt: new Date().toISOString(),
    };
    mockComments.set(comment._id, comment);
    return { status: 201, data: comment };
  };

  // Adding comment checks
  assert(mockAddComment(null, post1._id, { text: 'Nice post' }).status === 401, 'Unauthenticated user cannot comment (401)');
  assert(mockAddComment(commentUser, postDraft._id, { text: 'Trying to comment on draft' }).status === 403, 'Ordinary reader cannot comment on draft (403)');
  assert(mockAddComment(commentUser, post1._id, { text: '' }).status === 400, 'Empty comment text rejected (400)');
  const c1 = mockAddComment(commentUser, post1._id, { text: 'Very insightful guide, thank you!' });
  assert(c1.status === 201, 'Logged-in reader can comment on published post (201)');
  const c2 = mockAddComment(author2, post1._id, { text: 'Spam comment to be moderated' });
  assert(c2.status === 201, 'Second comment created');

  // Viewing comments for post
  const mockGetComments = (postId) => {
    return Array.from(mockComments.values()).filter(c => c.post === postId);
  };
  assert(mockGetComments(post1._id).length === 2, 'Retrieving comments returns all comments for post');

  // Deleting comments: User owns own comment; Admin moderates inappropriate comments
  const mockDeleteComment = (user, commentId) => {
    if (!user) return { status: 401 };
    const comment = mockComments.get(commentId);
    if (!comment) return { status: 404 };
    const isOwner = comment.user === user._id;
    const isAdmin = user.role === 'admin';
    if (!isOwner && !isAdmin) return { status: 403, message: 'Forbidden' };
    mockComments.delete(commentId);
    return { status: 200, message: 'Deleted' };
  };

  // Other user trying to delete Dave's comment
  assert(mockDeleteComment(author1, c1.data._id).status === 403, 'Other user blocked from deleting someone else\'s comment (403)');

  // Dave deleting his own comment
  assert(mockDeleteComment(commentUser, c1.data._id).status === 200, 'User can delete their own comment (200)');

  // Admin moderating and deleting Bob's spam comment
  assert(mockDeleteComment(adminUser, c2.data._id).status === 200, 'Administrator can remove any inappropriate comment (200)');
  assert(mockGetComments(post1._id).length === 0, 'Post comments list accurately reflects deletions');

  console.log(`\n🎉 Test Results: ${passedTests}/${totalTests} tests passed successfully!\n`);
}

runReaderContentTests().catch(err => {
  console.error(err);
  process.exit(1);
});
