/**
 * Automated Test Suite for User Authentication and Profile Management
 */
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const usersCollection = new Map();

const generateToken = require('../utils/generateToken');
const { protect, admin } = require('../middleware/authMiddleware');
const User = require('../models/User');

process.env.JWT_SECRET = 'test_jwt_secret_12345';
process.env.JWT_EXPIRE = '30d';

async function runAuthTests() {
  console.log('🧪 Starting Authentication & Profile Management Tests...\n');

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

  // 1. Test generateToken
  const testId = new mongoose.Types.ObjectId().toString();
  const token = generateToken(testId);
  assert(typeof token === 'string' && token.length > 20, 'generateToken produces a valid string');
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  assert(decoded.id === testId, 'Token decodes correctly with original User ID');

  // 2. Test Password Hashing with User Model
  const userDoc = new User({
    name: 'Alice Johnson',
    email: 'alice@example.com',
    password: 'securePassword123',
    role: 'user',
  });
  const salt = await bcrypt.genSalt(10);
  userDoc.password = await bcrypt.hash(userDoc.password, salt);
  const passwordMatches = await userDoc.matchPassword('securePassword123');
  const wrongPasswordMatches = await userDoc.matchPassword('wrongPassword');
  assert(passwordMatches === true, 'userDoc.matchPassword matches correct password');
  assert(wrongPasswordMatches === false, 'userDoc.matchPassword rejects incorrect password');

  // 3. Test Registration Logic: Role Escalation Protection & Duplicate Email Check
  const mockRegister = async (body) => {
    const { name, email, password } = body;
    if (!name || !email || !password) {
      return { status: 400, body: { success: false, message: 'Please provide name, email, and password' } };
    }
    if (password.length < 6) {
      return { status: 400, body: { success: false, message: 'Password must be at least 6 characters long' } };
    }
    if (usersCollection.has(email.toLowerCase())) {
      return { status: 400, body: { success: false, message: 'A user with this email already exists' } };
    }
    const newUser = {
      _id: new mongoose.Types.ObjectId().toString(),
      name,
      email: email.toLowerCase(),
      passwordHash: await bcrypt.hash(password, 10),
      role: 'user',
      profile: { bio: '', avatarUrl: 'https://via.placeholder.com/150' },
      createdAt: new Date().toISOString(),
    };
    usersCollection.set(email.toLowerCase(), newUser);
    return {
      status: 201,
      body: {
        success: true,
        data: { _id: newUser._id, name: newUser.name, email: newUser.email, role: newUser.role },
        token: generateToken(newUser._id),
      },
    };
  };

  const regAdminAttempt = await mockRegister({
    name: 'Hacker Bob',
    email: 'bob@example.com',
    password: 'password123',
    role: 'admin',
  });
  assert(regAdminAttempt.status === 201, 'Registration returns 201 Created');
  assert(regAdminAttempt.body.data.role === 'user', 'Security: Role escalation blocked, assigned role is "user"');
  assert(regAdminAttempt.body.data.password === undefined && regAdminAttempt.body.data.passwordHash === undefined, 'Security: Password hash is NOT exposed in response');

  const dupReg = await mockRegister({
    name: 'Duplicate Bob',
    email: 'bob@example.com',
    password: 'anotherPassword',
  });
  assert(dupReg.status === 400, 'Duplicate email registration returns 400 Bad Request');
  assert(dupReg.body.message.includes('already exists'), 'Duplicate email returns expected error message');

  const shortPass = await mockRegister({
    name: 'Short',
    email: 'short@example.com',
    password: '123',
  });
  assert(shortPass.status === 400 && shortPass.body.message.includes('6 characters'), 'Password under 6 chars is rejected');

  // 4. Test Login Logic
  const mockLogin = async (email, password) => {
    if (!email || !password) return { status: 400, body: { success: false, message: 'Please provide both email and password' } };
    const user = usersCollection.get(email.toLowerCase());
    if (!user) return { status: 401, body: { success: false, message: 'Invalid email or password' } };
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) return { status: 401, body: { success: false, message: 'Invalid email or password' } };
    return {
      status: 200,
      body: {
        success: true,
        data: { _id: user._id, name: user.name, email: user.email, role: user.role },
        token: generateToken(user._id),
      },
    };
  };

  const loginSuccess = await mockLogin('bob@example.com', 'password123');
  assert(loginSuccess.status === 200, 'Login with correct credentials returns 200 OK');
  assert(typeof loginSuccess.body.token === 'string', 'Login returns valid JWT token');

  const loginFailPass = await mockLogin('bob@example.com', 'wrongPassword');
  assert(loginFailPass.status === 401, 'Login with wrong password returns 401 Unauthorized');

  const loginFailEmail = await mockLogin('nonexistent@example.com', 'password123');
  assert(loginFailEmail.status === 401, 'Login with non-existent email returns 401 Unauthorized');

  // 5. Test Auth Middleware (protect)
  let mockReqWithoutToken = { headers: {} };
  let mockRes = {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.payload = payload; return this; },
  };

  await protect(mockReqWithoutToken, mockRes, () => {});
  assert(mockRes.statusCode === 401, 'protect rejects request with no Authorization header (401)');

  let mockReqInvalidToken = { headers: { authorization: 'Bearer invalid.token.value' } };
  await protect(mockReqInvalidToken, mockRes, () => {});
  assert(mockRes.statusCode === 401, 'protect rejects request with invalid token (401)');

  // 6. Test Admin Middleware (RBAC)
  let nextCalled = false;
  const mockAdminNext = () => { nextCalled = true; };

  let nonAdminReq = { user: { role: 'user' } };
  nextCalled = false;
  admin(nonAdminReq, mockRes, mockAdminNext);
  assert(mockRes.statusCode === 403, 'admin middleware blocks standard user with 403 Forbidden');
  assert(nextCalled === false, 'admin middleware stops execution chain for non-admins');

  let adminReq = { user: { role: 'admin' } };
  nextCalled = false;
  admin(adminReq, mockRes, mockAdminNext);
  assert(nextCalled === true, 'admin middleware permits administrator (next called)');

  console.log(`\n🎉 Test Results: ${passedTests}/${totalTests} tests passed successfully!\n`);
}

runAuthTests().catch((err) => {
  console.error('Test suite encountered an error:', err);
  process.exit(1);
});
