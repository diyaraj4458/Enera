import express from 'express';
import { getMe, login, logout, register, updateProfile } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimitMiddleware.js';
import {
  loginValidator,
  profileUpdateValidator,
  registerValidator,
} from '../validators/validators.js';

const router = express.Router();

router.post('/register', authRateLimiter, registerValidator, register);
router.post('/login', authRateLimiter, loginValidator, login);
router.post('/logout', logout);
router.get('/me', protect, getMe);
router.put('/profile', protect, profileUpdateValidator, updateProfile);

export default router;
