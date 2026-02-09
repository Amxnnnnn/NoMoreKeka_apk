import { generateOTP, getOTPExpiryTime, isOTPExpired } from '../utils/otp';
import { OTPPurpose } from '../types';

describe('OTP Service Integration', () => {
  describe('OTP Generation', () => {
    it('should generate a valid 6-digit OTP', () => {
      const otp = generateOTP();
      
      expect(otp).toBeDefined();
      expect(otp).toHaveLength(6);
      expect(/^\d{6}$/.test(otp)).toBe(true);
      expect(parseInt(otp)).toBeGreaterThanOrEqual(100000);
      expect(parseInt(otp)).toBeLessThanOrEqual(999999);
    });

    it('should generate different OTPs on multiple calls', () => {
      const otp1 = generateOTP();
      const otp2 = generateOTP();
      const otp3 = generateOTP();
      
      // While theoretically possible to be the same, it's extremely unlikely
      expect(new Set([otp1, otp2, otp3]).size).toBeGreaterThan(1);
    });
  });

  describe('OTP Expiry Management', () => {
    it('should generate future expiry time', () => {
      const expiryTime = getOTPExpiryTime();
      const now = new Date();
      
      expect(expiryTime).toBeInstanceOf(Date);
      expect(expiryTime.getTime()).toBeGreaterThan(now.getTime());
    });

    it('should correctly identify expired OTPs', () => {
      const pastDate = new Date();
      pastDate.setMinutes(pastDate.getMinutes() - 5);
      
      const futureDate = new Date();
      futureDate.setMinutes(futureDate.getMinutes() + 5);
      
      expect(isOTPExpired(pastDate)).toBe(true);
      expect(isOTPExpired(futureDate)).toBe(false);
    });

    it('should set expiry time approximately 10 minutes in future', () => {
      const expiryTime = getOTPExpiryTime();
      const now = new Date();
      const diffInMinutes = (expiryTime.getTime() - now.getTime()) / (1000 * 60);
      
      expect(diffInMinutes).toBeCloseTo(10, 0);
    });
  });

  describe('OTP Purpose Validation', () => {
    it('should support EMAIL_VERIFICATION purpose', () => {
      expect(OTPPurpose.EMAIL_VERIFICATION).toBe('EMAIL_VERIFICATION');
    });

    it('should support PASSWORD_RESET purpose', () => {
      expect(OTPPurpose.PASSWORD_RESET).toBe('PASSWORD_RESET');
    });
  });
});