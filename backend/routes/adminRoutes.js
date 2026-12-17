import express from 'express';
import {
  getAllOrders,
  getAllUsersWithDetails,
  getDashboardStats,
  syncExternalCatalog,
  updateOrderStatus,
  updateUserRole,
} from '../controllers/adminController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, authorizeRoles('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getAllUsersWithDetails);
router.put('/users/:id/role', updateUserRole);
router.get('/orders', getAllOrders);
router.put('/orders/:id', updateOrderStatus);
router.post('/import-external', syncExternalCatalog);

export default router;
