import prisma from '../config/database';
import { generateOTP, getOTPExpiryTime, isOTPExpired } from '../utils/otp';
import { OTPPurpose } from '../types';

export class OTPService {
  /**
   * Generate and store a new OTP for a user
   */
  async generateAndStoreOTP(userId: string, purpose: OTPPurpose): Promise<string> {
    try {
      // Clean up any existing OTPs for this user and purpose
      await this.cleanupUserOTPs(userId, purpose);

      // Generate new OTP
      const otpCode = generateOTP();
      const expiresAt = getOTPExpiryTime();

      // Store in database
      await prisma.oTP.create({
        data: {
          code: otpCode,
          purpose,
          expiresAt,
          userId
        }
      });

      return otpCode;
    } catch (error) {
      throw new Error('Failed to generate OTP');
    }
  }

  /**
   * Verify an OTP for a user
   */
  async verifyOTP(userId: string, code: string, purpose: OTPPurpose): Promise<boolean> {
    try {
      // Find the OTP record
      const otpRecord = await prisma.oTP.findFirst({
        where: {
          userId,
          code,
          purpose
        }
      });

      if (!otpRecord) {
        return false; // OTP not found
      }

      // Check if OTP has expired
      if (isOTPExpired(otpRecord.expiresAt)) {
        // Clean up expired OTP
        await this.cleanupUserOTPs(userId, purpose);
        return false;
      }

      // OTP is valid, clean it up (one-time use)
      await this.cleanupUserOTPs(userId, purpose);
      return true;
    } catch (error) {
      throw new Error('Failed to verify OTP');
    }
  }

  /**
   * Clean up expired OTPs for all users
   */
  async cleanupExpiredOTPs(): Promise<void> {
    try {
      const now = new Date();
      await prisma.oTP.deleteMany({
        where: {
          expiresAt: {
            lt: now
          }
        }
      });
    } catch (error) {
      throw new Error('Failed to cleanup expired OTPs');
    }
  }

  /**
   * Clean up OTPs for a specific user and purpose
   */
  private async cleanupUserOTPs(userId: string, purpose: OTPPurpose): Promise<void> {
    await prisma.oTP.deleteMany({
      where: {
        userId,
        purpose
      }
    });
  }

  /**
   * Check if user has a valid OTP for a purpose
   */
  async hasValidOTP(userId: string, purpose: OTPPurpose): Promise<boolean> {
    try {
      const otpRecord = await prisma.oTP.findFirst({
        where: {
          userId,
          purpose
        }
      });

      if (!otpRecord) {
        return false;
      }

      // Check if expired
      if (isOTPExpired(otpRecord.expiresAt)) {
        // Clean up expired OTP
        await this.cleanupUserOTPs(userId, purpose);
        return false;
      }

      return true;
    } catch (error) {
      return false;
    }
  }
}

// Export singleton instance
export const otpService = new OTPService();