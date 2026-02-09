import { Router } from 'express';
import { register, login, verifyOTP, getCurrentUser, logout } from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';
import { validate, registerSchema, loginSchema, verifyOTPSchema } from '../utils/validation';
import { authRateLimiter, loginRateLimiter, otpRateLimiter } from '../middleware/rateLimiter';

const router = Router();

// Public routes with rate limiting DISABLED FOR TESTING
router.post('/register', /* authRateLimiter, */ validate(registerSchema), register);
router.post('/login', /* loginRateLimiter, */ validate(loginSchema), login);
router.post('/verify-otp', /* otpRateLimiter, */ validate(verifyOTPSchema), verifyOTP);

// Protected routes
router.get('/me', authenticateToken, getCurrentUser);
router.post('/logout', authenticateToken, logout);

export default router;
