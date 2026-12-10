import express from 'express';
import { createOrder, getMyOrders, getOrderById } from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';
import { orderValidator } from '../validators/validators.js';

const router = express.Router();

router.use(protect);

router.post('/', orderValidator, createOrder);
router.get('/my-orders', getMyOrders);
router.get('/:id', getOrderById);

export default router;
