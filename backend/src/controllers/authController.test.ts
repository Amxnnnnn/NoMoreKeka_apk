import request from 'supertest';
import app from '../index';
import prisma from '../config/database';
import { hashPassword } from '../utils/password';
import { generateToken } from '../utils/jwt';
import { otpService } from '../services/otpService';
import { OTPPurpose } from '../types';

describe('Auth Controller', () => {
  let testCompanyId: string;
  let testUserId: string;
  let testUserEmail: string;

  beforeAll(async () => {
    // Create a test company
    const company = await prisma.company.create({
      data: {
        name: 'Test Company'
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
    // Clean up users before each test
    await prisma.user.deleteMany({});
    await prisma.oTP.deleteMany({});
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          password: 'Test@1234'
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.user).toBeDefined();
      expect(response.body.user.email).toBe('test@example.com');
      expect(response.body.user.isVerified).toBe(false);
    });

    it('should reject registration with existing email', async () => {
      // Create a user first
      await prisma.user.create({
        data: {
          email: 'existing@example.com',
          passwordHash: await hashPassword('Test@1234'),
          isVerified: false,
          role: 'USER',
          companyId: testCompanyId
        }
      });

      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'existing@example.com',
          password: 'Test@1234'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errorCode).toBe('AUTH_005');
    });

    it('should reject registration with invalid email', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'invalid-email',
          password: 'Test@1234'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errorCode).toBe('VALIDATION_ERROR');
    });

    it('should reject registration with weak password', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          password: 'weak'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errorCode).toBe('VALIDATION_ERROR');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      // Create a verified user for login tests
      const user = await prisma.user.create({
        data: {
          email: 'verified@example.com',
          passwordHash: await hashPassword('Test@1234'),
          isVerified: true,
          role: 'USER',
          companyId: testCompanyId
        }
      });
      testUserId = user.id;
      testUserEmail = user.email;
    });

    it('should login with correct credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'verified@example.com',
          password: 'Test@1234'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.token).toBeDefined();
      expect(response.body.user).toBeDefined();
      expect(response.body.user.email).toBe('verified@example.com');
    });

    it('should reject login with incorrect password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'verified@example.com',
          password: 'WrongPassword@123'
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.errorCode).toBe('AUTH_001');
    });

    it('should reject login with non-existent email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'Test@1234'
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.errorCode).toBe('AUTH_001');
    });

    it('should reject login for unverified account', async () => {
      // Create an unverified user
      await prisma.user.create({
        data: {
          email: 'unverified@example.com',
          passwordHash: await hashPassword('Test@1234'),
          isVerified: false,
          role: 'USER',
          companyId: testCompanyId
        }
      });

      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'unverified@example.com',
          password: 'Test@1234'
        });

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body.errorCode).toBe('AUTH_002');
    });
  });

  describe('POST /api/auth/verify-otp', () => {
    beforeEach(async () => {
      // Create an unverified user
      const user = await prisma.user.create({
        data: {
          email: 'toverify@example.com',
          passwordHash: await hashPassword('Test@1234'),
          isVerified: false,
          role: 'USER',
          companyId: testCompanyId
        }
      });
      testUserId = user.id;
    });

    it('should verify OTP successfully', async () => {
      // Generate OTP
      const otpCode = await otpService.generateAndStoreOTP(testUserId, OTPPurpose.EMAIL_VERIFICATION);

      const response = await request(app)
        .post(`/api/auth/verify-otp?userId=${testUserId}`)
        .send({
          otp: otpCode
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      // Verify user is now verified
      const user = await prisma.user.findUnique({ where: { id: testUserId } });
      expect(user?.isVerified).toBe(true);
    });

    it('should reject invalid OTP', async () => {
      const response = await request(app)
        .post(`/api/auth/verify-otp?userId=${testUserId}`)
        .send({
          otp: '000000'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errorCode).toBe('OTP_001');
    });

    it('should reject OTP verification without userId', async () => {
      const response = await request(app)
        .post('/api/auth/verify-otp')
        .send({
          otp: '123456'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errorCode).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /api/auth/me', () => {
    let validToken: string;

    beforeEach(async () => {
      // Create a verified user
      const user = await prisma.user.create({
        data: {
          email: 'authuser@example.com',
          passwordHash: await hashPassword('Test@1234'),
          isVerified: true,
          role: 'USER',
          companyId: testCompanyId
        }
      });
      testUserId = user.id;

      // Generate valid token
      validToken = generateToken({
        userId: user.id,
        role: user.role,
        companyId: user.companyId
      });
    });

    it('should return user info with valid token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.user).toBeDefined();
      expect(response.body.user.id).toBe(testUserId);
    });

    it('should reject request without token', async () => {
      const response = await request(app)
        .get('/api/auth/me');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.errorCode).toBe('AUTH_003');
    });

    it('should reject request with invalid token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.errorCode).toBe('AUTH_003');
    });
  });

  describe('POST /api/auth/logout', () => {
    let validToken: string;

    beforeEach(async () => {
      // Create a verified user
      const user = await prisma.user.create({
        data: {
          email: 'logoutuser@example.com',
          passwordHash: await hashPassword('Test@1234'),
          isVerified: true,
          role: 'USER',
          companyId: testCompanyId
        }
      });

      // Generate valid token
      validToken = generateToken({
        userId: user.id,
        role: user.role,
        companyId: user.companyId
      });
    });

    it('should logout successfully with valid token', async () => {
      const response = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});
