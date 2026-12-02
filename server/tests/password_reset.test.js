/**
 * Automated Unit & Security Test Suite for Password Reset Functionality
 */
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const User = require('../models/User');

// Intercept nodemailer.createTransport before loading authController
let lastSentMail = null;
nodemailer.createTransport = () => ({
  sendMail: async (mailOptions) => {
    lastSentMail = mailOptions;
    return { messageId: 'mock-message-id' };
  },
});

const { forgotPassword, resetPassword } = require('../controllers/authController');

function createMockRes() {
  return {
    statusCode: 200,
    payload: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.payload = data;
      return this;
    },
  };
}

async function runPasswordResetTests() {
  console.log('🧪 Starting Password Reset Security & Token Tests...\n');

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

  process.env.SMTP_HOST = 'smtp.test.local';
  process.env.SMTP_PORT = '587';
  process.env.SMTP_USER = 'smtp-secret-user';
  process.env.SMTP_PASS = 'smtp-secret-pass';
  process.env.CLIENT_URL = 'http://localhost:3000';

  // 1. Test User.getResetPasswordToken() hashing and expiration
  const userDoc = new User({
    name: 'Reset User',
    email: 'reset@example.com',
    password: 'oldPassword123',
  });

  const rawToken = userDoc.getResetPasswordToken();
  const expectedHash = crypto.createHash('sha256').update(rawToken).digest('hex');

  assert(typeof rawToken === 'string' && rawToken.length === 64, 'getResetPasswordToken generates 64-char hex raw token');
  assert(userDoc.resetPasswordToken === expectedHash, 'Database stores SHA-256 hash instead of raw token');
  assert(userDoc.resetPasswordExpire > Date.now(), 'Reset token expiration is set in the future');

  // Ensure select: false hides reset fields from default schema projection
  assert(User.schema.path('resetPasswordToken').options.select === false, 'resetPasswordToken has select: false');
  assert(User.schema.path('resetPasswordExpire').options.select === false, 'resetPasswordExpire has select: false');

  // 2. Test forgotPassword does not reveal unregistered vs registered emails
  const originalFindOne = User.findOne;
  let inMemoryUser = new User({
    name: 'Jane Tester',
    email: 'jane@example.com',
    password: 'initialPassword1',
  });
  inMemoryUser.save = async () => inMemoryUser;

  User.findOne = async (query) => {
    if (query.email === 'jane@example.com') return inMemoryUser;
    if (
      query.resetPasswordToken &&
      query.resetPasswordToken === inMemoryUser.resetPasswordToken &&
      inMemoryUser.resetPasswordExpire > Date.now()
    ) {
      return inMemoryUser;
    }
    return null;
  };

  // Unregistered email
  lastSentMail = null;
  const resUnreg = createMockRes();
  await forgotPassword({ body: { email: 'unknown@example.com' } }, resUnreg, () => {});
  assert(resUnreg.statusCode === 200 && resUnreg.payload.success === true, 'Unregistered email returns 200 OK');
  assert(lastSentMail === null, 'No email is sent for unregistered email');

  // Registered email
  lastSentMail = null;
  const resReg = createMockRes();
  await forgotPassword({ body: { email: 'jane@example.com' } }, resReg, () => {});
  assert(resReg.statusCode === 200 && resReg.payload.success === true, 'Registered email returns 200 OK');
  assert(
    resUnreg.payload.message === resReg.payload.message,
    'Registered and unregistered emails return identical response message (no user enumeration)'
  );
  assert(
    !JSON.stringify(resReg.payload).includes('smtp-secret') &&
      !JSON.stringify(resReg.payload).includes(inMemoryUser.resetPasswordToken || 'x') &&
      !resReg.payload.resetToken &&
      !resReg.payload.token,
    'API response does NOT expose SMTP credentials or reset tokens'
  );
  assert(lastSentMail !== null && lastSentMail.to === 'jane@example.com', 'Nodemailer sends reset email to registered user');

  // Extract raw token from emailed link
  const match = lastSentMail.text.match(/\/reset-password\/([a-f0-9]+)/);
  const emailedToken = match ? match[1] : null;
  assert(Boolean(emailedToken), 'Reset email contains valid reset link with token');

  // 3. Test invalid token rejected
  User.findOne = (query) => ({
    select: async () => {
      if (
        query.resetPasswordToken === inMemoryUser.resetPasswordToken &&
        inMemoryUser.resetPasswordExpire > Date.now()
      ) {
        return inMemoryUser;
      }
      return null;
    },
  });

  const resInvalidToken = createMockRes();
  await resetPassword(
    { params: { token: 'invalid_token_123' }, body: { password: 'newPassword123' } },
    resInvalidToken,
    () => {}
  );
  assert(resInvalidToken.statusCode === 400, 'Invalid reset token returns 400 Bad Request');

  // 4. Test expired token rejected
  const savedExpire = inMemoryUser.resetPasswordExpire;
  inMemoryUser.resetPasswordExpire = Date.now() - 1000;
  const resExpired = createMockRes();
  await resetPassword(
    { params: { token: emailedToken }, body: { password: 'newPassword123' } },
    resExpired,
    () => {}
  );
  assert(resExpired.statusCode === 400, 'Expired reset token returns 400 Bad Request');
  inMemoryUser.resetPasswordExpire = savedExpire;

  // 5. Test short password rejected
  const resShortPass = createMockRes();
  await resetPassword(
    { params: { token: emailedToken }, body: { password: '123' } },
    resShortPass,
    () => {}
  );
  assert(resShortPass.statusCode === 400, 'Password shorter than 6 characters is rejected (400)');

  // 6. Test valid password reset succeeds and invalidates token
  const resSuccess = createMockRes();
  await resetPassword(
    { params: { token: emailedToken }, body: { password: 'newStrongPassword99' } },
    resSuccess,
    () => {}
  );
  assert(resSuccess.statusCode === 200 && resSuccess.payload.success === true, 'Valid reset token updates password (200)');
  assert(inMemoryUser.password === 'newStrongPassword99', 'User password updated');
  assert(inMemoryUser.resetPasswordToken === undefined, 'resetPasswordToken invalidated after use');
  assert(inMemoryUser.resetPasswordExpire === undefined, 'resetPasswordExpire invalidated after use');

  // 7. Test token cannot be reused a second time
  const resReuse = createMockRes();
  await resetPassword(
    { params: { token: emailedToken }, body: { password: 'anotherPassword123' } },
    resReuse,
    () => {}
  );
  assert(resReuse.statusCode === 400, 'Reusing an already-used reset token is rejected (400)');

  User.findOne = originalFindOne;
  console.log(`\n🎉 Test Results: ${passed}/${total} password reset tests passed successfully!\n`);
}

runPasswordResetTests().catch((err) => {
  console.error('Password reset test error:', err);
  process.exit(1);
});
