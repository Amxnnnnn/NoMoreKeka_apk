import request from 'supertest';
import app from '../../index';
import prisma from '../../config/database';
import { hashPassword } from '../../utils/password';

/**
 * Integration Tests for Complete Authentication Flows
 * 
 * Tests the complete user journey:
 * - Registration → OTP Verification → Login
 * - Token persistence and validation
 * 
 * Requirements: 1.1, 1.5, 2.1, 3.1, 4.1, 4.2
 */
describe('Authentication Flow Integration Tests', () => {
  let testCompanyId: string;

  beforeAll(async () => {
    // Create a test company
    const company = await prisma.company.create({
      data: {
        name: 'Integration Test Company'
      }
    });
    testCompanyId = company.id;
  });

  afterAll(async () => {
    // Clean up test data
    await prisma.user.deleteMany({});
    await prisma.company.deleteMany({});
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    // Clean up users and OTPs before each test
    await prisma.oTP.deleteMany({});
    await prisma.user.deleteMany({});
  });

  describe('Complete Registration → OTP Verification → Login Flow', () => {
    it('should complete full authentication flow successfully', async () => {
      const testEmail = 'integration@example.com';
      const testPassword = 'Test@1234';
      let userId: string;
      let otpCode: string;
      let authToken: string;

      // Step 1: Register a new user
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send({
          email: testEmail,
          password: testPassword
        });

      expect(registerResponse.status).toBe(201);
      expect(registerResponse.body.success).toBe(true);
      expect(registerResponse.body.user).toBeDefined();
      expect(registerResponse.body.user.email).toBe(testEmail);
      expect(registerResponse.body.user.isVerified).toBe(false);
      
      userId = registerResponse.body.user.id;

      // Verify OTP was created in database
      const otpRecord = await prisma.oTP.findFirst({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      });
      expect(otpRecord).toBeDefined();
      expect(otpRecord?.purpose).toBe('EMAIL_VERIFICATION');
      otpCode = otpRecord!.code;

      // Step 2: Attempt login before verification (should fail)
      const loginBeforeVerifyResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: testEmail,
          password: testPassword
        });

      expect(loginBeforeVerifyResponse.status).toBe(403);
      expect(loginBeforeVerifyResponse.body.success).toBe(false);
      expect(loginBeforeVerifyResponse.body.errorCode).toBe('AUTH_002');
      expect(loginBeforeVerifyResponse.body.message).toContain('not verified');

      // Step 3: Verify OTP
      const verifyResponse = await request(app)
        .post(`/api/auth/verify-otp?userId=${userId}`)
        .send({
          otp: otpCode
        });

      expect(verifyResponse.status).toBe(200);
      expect(verifyResponse.body.success).toBe(true);
      expect(verifyResponse.body.message).toContain('verified');

      // Verify user is now verified in database
      const verifiedUser = await prisma.user.findUnique({
        where: { id: userId }
      });
      expect(verifiedUser?.isVerified).toBe(true);

      // Step 4: Login after verification (should succeed)
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: testEmail,
          password: testPassword
        });

      expect(loginResponse.status).toBe(200);
      expect(loginResponse.body.success).toBe(true);
      expect(loginResponse.body.token).toBeDefined();
      expect(loginResponse.body.user).toBeDefined();
      expect(loginResponse.body.user.email).toBe(testEmail);
      expect(loginResponse.body.user.isVerified).toBe(true);
      
      authToken = loginResponse.body.token;

      // Step 5: Access protected endpoint with token
      const meResponse = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(meResponse.status).toBe(200);
      expect(meResponse.body.success).toBe(true);
      expect(meResponse.body.user).toBeDefined();
      expect(meResponse.body.user.id).toBe(userId);
      expect(meResponse.body.user.email).toBe(testEmail);

      // Step 6: Logout
      const logoutResponse = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${authToken}`);

      expect(logoutResponse.status).toBe(200);
      expect(logoutResponse.body.success).toBe(true);
    });

    it('should reject login with wrong password after successful registration', async () => {
      const testEmail = 'wrongpass@example.com';
      const testPassword = 'Test@1234';
      const wrongPassword = 'Wrong@1234';

      // Register user
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send({
          email: testEmail,
          password: testPassword
        });

      expect(registerResponse.status).toBe(201);
      const userId = registerResponse.body.user.id;

      // Get OTP and verify
      const otpRecord = await prisma.oTP.findFirst({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      });
      
      await request(app)
        .post(`/api/auth/verify-otp?userId=${userId}`)
        .send({ otp: otpRecord!.code });

      // Attempt login with wrong password
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: testEmail,
          password: wrongPassword
        });

      expect(loginResponse.status).toBe(401);
      expect(loginResponse.body.success).toBe(false);
      expect(loginResponse.body.errorCode).toBe('AUTH_001');
    });

    it('should reject OTP verification with invalid code', async () => {
      const testEmail = 'invalidotp@example.com';
      const testPassword = 'Test@1234';

      // Register user
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send({
          email: testEmail,
          password: testPassword
        });

      expect(registerResponse.status).toBe(201);
      const userId = registerResponse.body.user.id;

      // Attempt verification with invalid OTP
      const verifyResponse = await request(app)
        .post(`/api/auth/verify-otp?userId=${userId}`)
        .send({
          otp: '000000'
        });

      expect(verifyResponse.status).toBe(400);
      expect(verifyResponse.body.success).toBe(false);
      expect(verifyResponse.body.errorCode).toBe('OTP_001');

      // Verify user is still not verified
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });
      expect(user?.isVerified).toBe(false);
    });
  });

  describe('Token Persistence and Validation', () => {
    it('should maintain valid token across multiple requests', async () => {
      const testEmail = 'persistent@example.com';
      const testPassword = 'Test@1234';

      // Create and verify user
      const user = await prisma.user.create({
        data: {
          email: testEmail,
          passwordHash: await hashPassword(testPassword),
          isVerified: true,
          role: 'USER',
          companyId: testCompanyId
        }
      });

      // Login to get token
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: testEmail,
          password: testPassword
        });

      expect(loginResponse.status).toBe(200);
      const authToken = loginResponse.body.token;

      // Make multiple requests with the same token
      for (let i = 0; i < 5; i++) {
        const meResponse = await request(app)
          .get('/api/auth/me')
          .set('Authorization', `Bearer ${authToken}`);

        expect(meResponse.status).toBe(200);
        expect(meResponse.body.success).toBe(true);
        expect(meResponse.body.user.id).toBe(user.id);
      }
    });

    it('should reject expired or invalid tokens', async () => {
      const invalidToken = 'invalid.token.here';

      const meResponse = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${invalidToken}`);

      expect(meResponse.status).toBe(401);
      expect(meResponse.body.success).toBe(false);
      expect(meResponse.body.errorCode).toBe('AUTH_003');
    });

    it('should handle token validation on app restart simulation', async () => {
      const testEmail = 'restart@example.com';
      const testPassword = 'Test@1234';

      // Create and verify user
      await prisma.user.create({
        data: {
          email: testEmail,
          passwordHash: await hashPassword(testPassword),
          isVerified: true,
          role: 'USER',
          companyId: testCompanyId
        }
      });

      // Login to get token
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: testEmail,
          password: testPassword
        });

      const authToken = loginResponse.body.token;

      // Simulate app restart by making a fresh request with stored token
      // This simulates reading token from secure storage on app startup
      const meResponse = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(meResponse.status).toBe(200);
      expect(meResponse.body.success).toBe(true);
      expect(meResponse.body.user.email).toBe(testEmail);
    });

    it('should handle missing token gracefully', async () => {
      const meResponse = await request(app)
        .get('/api/auth/me');

      expect(meResponse.status).toBe(401);
      expect(meResponse.body.success).toBe(false);
      expect(meResponse.body.errorCode).toBe('AUTH_003');
      expect(meResponse.body.message).toContain('token');
    });
  });

  describe('Multiple User Registration Flow', () => {
    it('should handle multiple users registering and logging in independently', async () => {
      const users = [
        { email: 'user1@example.com', password: 'User1@1234' },
        { email: 'user2@example.com', password: 'User2@1234' },
        { email: 'user3@example.com', password: 'User3@1234' }
      ];

      const tokens: string[] = [];

      // Register and verify all users
      for (const userData of users) {
        // Register
        const registerResponse = await request(app)
          .post('/api/auth/register')
          .send(userData);

        expect(registerResponse.status).toBe(201);
        const userId = registerResponse.body.user.id;

        // Get OTP and verify
        const otpRecord = await prisma.oTP.findFirst({
          where: { userId },
          orderBy: { createdAt: 'desc' }
        });

        await request(app)
          .post(`/api/auth/verify-otp?userId=${userId}`)
          .send({ otp: otpRecord!.code });

        // Login
        const loginResponse = await request(app)
          .post('/api/auth/login')
          .send(userData);

        expect(loginResponse.status).toBe(200);
        tokens.push(loginResponse.body.token);
      }

      // Verify each token works independently
      for (let i = 0; i < tokens.length; i++) {
        const meResponse = await request(app)
          .get('/api/auth/me')
          .set('Authorization', `Bearer ${tokens[i]}`);

        expect(meResponse.status).toBe(200);
        expect(meResponse.body.user.email).toBe(users[i].email);
      }
    });
  });

  describe('Error Recovery Flow', () => {
    it('should allow user to retry after failed OTP verification', async () => {
      const testEmail = 'retry@example.com';
      const testPassword = 'Test@1234';

      // Register user
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send({
          email: testEmail,
          password: testPassword
        });

      const userId = registerResponse.body.user.id;

      // Get correct OTP
      const otpRecord = await prisma.oTP.findFirst({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      });
      const correctOtp = otpRecord!.code;

      // First attempt with wrong OTP
      const wrongVerifyResponse = await request(app)
        .post(`/api/auth/verify-otp?userId=${userId}`)
        .send({ otp: '000000' });

      expect(wrongVerifyResponse.status).toBe(400);

      // Second attempt with correct OTP
      const correctVerifyResponse = await request(app)
        .post(`/api/auth/verify-otp?userId=${userId}`)
        .send({ otp: correctOtp });

      expect(correctVerifyResponse.status).toBe(200);
      expect(correctVerifyResponse.body.success).toBe(true);

      // Verify user can now login
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: testEmail,
          password: testPassword
        });

      expect(loginResponse.status).toBe(200);
      expect(loginResponse.body.token).toBeDefined();
    });
  });
});
