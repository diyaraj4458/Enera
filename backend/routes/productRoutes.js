import express from 'express';
import {
  addOrUpdateReview,
  createProduct,
  deleteProduct,
  getCategories,
  getProductById,
  getProducts,
  updateProduct,
} from '../controllers/productController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import { productValidator, reviewValidator } from '../validators/validators.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/categories', getCategories);
router.get('/:id', getProductById);

router.post('/', protect, authorizeRoles('admin'), productValidator, createProduct);
router.put('/:id', protect, authorizeRoles('admin'), productValidator, updateProduct);
router.delete('/:id', protect, authorizeRoles('admin'), deleteProduct);

router.post('/:id/reviews', protect, reviewValidator, addOrUpdateReview);

export default router;
