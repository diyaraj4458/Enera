import express from 'express';
import {
  addToCart,
  getCart,
  removeFromCart,
  updateCartItem,
} from '../controllers/cartController.js';
import { protect } from '../middleware/authMiddleware.js';
import { cartItemValidator } from '../validators/validators.js';

const router = express.Router();

router.use(protect);

router.get('/', getCart);
router.post('/', cartItemValidator, addToCart);
router.put('/:productId', updateCartItem);
router.delete('/:productId', removeFromCart);

export default router;
