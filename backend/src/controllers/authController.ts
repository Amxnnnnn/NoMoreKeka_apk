import { Request, Response } from 'express';
import prisma from '../config/database';
import { hashPassword, verifyPassword } from '../utils/password';
import { generateToken } from '../utils/jwt';
import { otpService } from '../services/otpService';
import { OTPPurpose, AuthenticatedRequest } from '../types';
import { AppError, asyncHandler } from '../middleware/errorHandler';
import { securityLogger } from '../utils/logger';

/**
 * Register a new user
 */
export const register = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;
  const ipAddress = req.ip || req.socket.remoteAddress;

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    throw new AppError('User with this email already exists', 400, 'AUTH_005');
  }

  // Get default company
  const defaultCompany = await prisma.company.findFirst();
  
  if (!defaultCompany) {
    throw new AppError('System configuration error: No default company found', 500, 'SYSTEM_ERROR');
  }

  // Hash password
  const passwordHash = await hashPassword(password);

  // Create user
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      isVerified: false,
      role: 'EMPLOYEE',
      companyId: defaultCompany.id
    }
  });

  // Log user registration
  securityLogger.logUserRegistration(user.id, user.email, ipAddress);

  // Generate OTP for email verification
  const otpCode = await otpService.generateAndStoreOTP(user.id, OTPPurpose.EMAIL_VERIFICATION);

  // Log OTP generation
  securityLogger.logOTPGeneration(user.id, OTPPurpose.EMAIL_VERIFICATION, ipAddress);

  // In production, send OTP via email
  // For development/testing, we'll log it
  console.log(`OTP for ${email}: ${otpCode}`);

  res.status(201).json({
    success: true,
    message: 'User registered successfully. Please verify your email with the OTP sent.',
    user: {
      id: user.id,
      email: user.email,
      isVerified: user.isVerified,
      role: user.role,
      companyId: user.companyId
    }
  });
});

/**
 * Login user
 */
export const login = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;
  const ipAddress = req.ip || req.socket.remoteAddress;
  const userAgent = req.get('user-agent');

  // Find user by email
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    securityLogger.logLoginFailure(email, 'User not found', ipAddress, userAgent);
    throw new AppError('Invalid email or password', 401, 'AUTH_001');
  }

  // Verify password
  const isPasswordValid = await verifyPassword(password, user.passwordHash);

  if (!isPasswordValid) {
    securityLogger.logLoginFailure(email, 'Invalid password', ipAddress, userAgent);
    throw new AppError('Invalid email or password', 401, 'AUTH_001');
  }

  // Check if user is verified
  if (!user.isVerified) {
    securityLogger.logLoginFailure(email, 'Account not verified', ipAddress, userAgent);
    throw new AppError('Account not verified. Please verify your email first.', 403, 'AUTH_002');
  }

  // Generate JWT token
  const token = generateToken({
    userId: user.id,
    role: user.role,
    companyId: user.companyId
  });

  // Log successful login and token generation
  securityLogger.logLoginSuccess(user.id, user.email, ipAddress, userAgent);
  securityLogger.logTokenGeneration(user.id, ipAddress);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    token,
    user: {
      id: user.id,
      email: user.email,
      isVerified: user.isVerified,
      role: user.role,
      companyId: user.companyId
    }
  });
});

/**
 * Verify OTP
 */
export const verifyOTP = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { otp } = req.body;
  const { userId } = req.query;
  const ipAddress = req.ip || req.socket.remoteAddress;

  if (!userId || typeof userId !== 'string') {
    throw new AppError('User ID is required', 400, 'VALIDATION_ERROR');
  }

  // Verify OTP
  const isValid = await otpService.verifyOTP(userId, otp, OTPPurpose.EMAIL_VERIFICATION);

  if (!isValid) {
    securityLogger.logOTPVerificationFailure(userId, 'Invalid or expired OTP', ipAddress);
    throw new AppError('Invalid or expired OTP', 400, 'OTP_001');
  }

  // Update user verification status
  await prisma.user.update({
    where: { id: userId },
    data: { isVerified: true }
  });

  // Log successful OTP verification
  securityLogger.logOTPVerificationSuccess(userId, OTPPurpose.EMAIL_VERIFICATION, ipAddress);

  res.status(200).json({
    success: true,
    message: 'Email verified successfully'
  });
});

/**
 * Get current user information
 */
export const getCurrentUser = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  // Extract user info from JWT payload
  const userPayload = req.user;

  if (!userPayload) {
    throw new AppError('Authentication required', 401, 'AUTH_003');
  }

  // Fetch full user details from database to get email and isVerified
  const user = await prisma.user.findUnique({
    where: { id: userPayload.userId }
  });

  if (!user) {
    throw new AppError('User not found', 404, 'AUTH_004');
  }

  // Return complete user information
  res.status(200).json({
    success: true,
    message: 'User information retrieved successfully',
    user: {
      id: user.id,
      email: user.email,
      isVerified: user.isVerified,
      role: user.role,
      companyId: user.companyId
    }
  });
});

/**
 * Logout user (client-side token removal)
 */
export const logout = async (_req: Request, res: Response): Promise<void> => {
  // JWT logout is handled client-side by removing the token
  // This endpoint is optional and can be used for logging purposes
  res.status(200).json({
    success: true,
    message: 'Logout successful'
  });
};
