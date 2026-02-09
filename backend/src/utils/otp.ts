import crypto from 'crypto';
import { config } from '../config/env';

/**
 * Generate a cryptographically secure 6-digit OTP
 */
export const generateOTP = (): string => {
  // Generate a random number between 100000 and 999999
  const randomBytes = crypto.randomBytes(4);
  const randomNumber = randomBytes.readUInt32BE(0);
  const otp = (randomNumber % 900000) + 100000;
  return otp.toString();
};

/**
 * Calculate OTP expiry time
 */
export const getOTPExpiryTime = (): Date => {
  const expiryTime = new Date();
  expiryTime.setMinutes(expiryTime.getMinutes() + config.otpExpiryMinutes);
  return expiryTime;
};

/**
 * Check if OTP has expired
 */
export const isOTPExpired = (expiryTime: Date): boolean => {
  return new Date() > expiryTime;
};