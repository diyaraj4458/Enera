import express from 'express';
import { cancelOrder, createOrder, getMyOrders, getOrderById } from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';
import { orderValidator } from '../validators/validators.js';

const router = express.Router();

router.use(protect);

router.post('/', orderValidator, createOrder);
router.get('/my-orders', getMyOrders);
router.get('/:id', getOrderById);
router.put('/:id/cancel', cancelOrder);

export default router;
