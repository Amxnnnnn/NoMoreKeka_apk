import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import {
  getLeaveBalance,
  applyLeave,
  getLeaveHistory,
  getLeaveStatus
} from '../controllers/leaveController';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

// Leave balance
router.get('/balance', getLeaveBalance);

// Apply for leave
router.post('/apply', applyLeave);

// Leave history
router.get('/history', getLeaveHistory);

// Leave status summary
router.get('/status', getLeaveStatus);

export default router;
