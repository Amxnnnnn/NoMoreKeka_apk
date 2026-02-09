import { Request } from 'express';

// User types
export interface User {
  id: string;
  email: string;
  isVerified: boolean;
  role: string;
  companyId: string;
}

// JWT Payload
export interface JWTPayload {
  userId: string;
  role: string;
  companyId: string;
  iat?: number;
  exp?: number;
}

// Request/Response types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: User;
  errorCode?: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  user?: User;
  errorCode?: string;
}

export interface VerifyOTPRequest {
  otp: string;
}

export interface VerifyResponse {
  success: boolean;
  message: string;
  errorCode?: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errorCode: string;
}

// Extended Request with user
export interface AuthenticatedRequest extends Request {
  user?: JWTPayload;
}

// OTP types
export enum OTPPurpose {
  EMAIL_VERIFICATION = 'EMAIL_VERIFICATION',
  PASSWORD_RESET = 'PASSWORD_RESET'
}

// Auth states
export enum AuthState {
  CHECKING_AUTH = 'CHECKING_AUTH',
  AUTHENTICATED = 'AUTHENTICATED',
  UNAUTHENTICATED = 'UNAUTHENTICATED'
}