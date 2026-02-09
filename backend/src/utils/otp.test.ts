import { generateOTP, getOTPExpiryTime, isOTPExpired } from './otp';

describe('OTP Utils', () => {
  describe('generateOTP', () => {
    it('should generate a 6-digit OTP', () => {
      const otp = generateOTP();
      
      expect(otp).toBeDefined();
      expect(otp).toHaveLength(6);
      expect(/^\d{6}$/.test(otp)).toBe(true);
    });

    it('should generate different OTPs', () => {
      const otp1 = generateOTP();
      const otp2 = generateOTP();
      
      // While theoretically possible to be the same, it's extremely unlikely
      expect(otp1).not.toBe(otp2);
    });

    it('should generate OTP within valid range', () => {
      const otp = generateOTP();
      const otpNumber = parseInt(otp);
      
      expect(otpNumber).toBeGreaterThanOrEqual(100000);
      expect(otpNumber).toBeLessThanOrEqual(999999);
    });
  });

  describe('getOTPExpiryTime', () => {
    it('should return a future date', () => {
      const expiryTime = getOTPExpiryTime();
      const now = new Date();
      
      expect(expiryTime).toBeInstanceOf(Date);
      expect(expiryTime.getTime()).toBeGreaterThan(now.getTime());
    });

    it('should be approximately 10 minutes in the future', () => {
      const expiryTime = getOTPExpiryTime();
      const now = new Date();
      const diffInMinutes = (expiryTime.getTime() - now.getTime()) / (1000 * 60);
      
      expect(diffInMinutes).toBeCloseTo(10, 0);
    });
  });

  describe('isOTPExpired', () => {
    it('should return false for future date', () => {
      const futureDate = new Date();
      futureDate.setMinutes(futureDate.getMinutes() + 5);
      
      expect(isOTPExpired(futureDate)).toBe(false);
    });

    it('should return true for past date', () => {
      const pastDate = new Date();
      pastDate.setMinutes(pastDate.getMinutes() - 5);
      
      expect(isOTPExpired(pastDate)).toBe(true);
    });

    it('should return true for current time', () => {
      const now = new Date();
      // Add a small delay to ensure the time has passed
      const slightlyPast = new Date(now.getTime() - 1);
      
      expect(isOTPExpired(slightlyPast)).toBe(true);
    });
  });
});