import express from 'express';
import { chatWithAssistant, getRecommendations } from '../controllers/aiController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';
import { aiRateLimiter } from '../middleware/rateLimitMiddleware.js';
import { aiChatValidator } from '../validators/validators.js';

const router = express.Router();

router.post('/chat', aiRateLimiter, optionalAuth, aiChatValidator, chatWithAssistant);
router.get('/recommendations', optionalAuth, getRecommendations);

export default router;
