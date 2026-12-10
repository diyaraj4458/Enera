import { body, validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';

export const validateRequest = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const formatted = result.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));
    return next(new ApiError(400, formatted[0].message, formatted));
  }
  next();
};

export const registerValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail({ gmail_remove_dots: false }),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/[0-9]/)
    .withMessage('Password must contain at least one number'),
  validateRequest,
];

export const loginValidator = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail({ gmail_remove_dots: false }),
  body('password').notEmpty().withMessage('Password is required'),
  validateRequest,
];

export const profileUpdateValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('phone')
    .optional()
    .trim()
    .isLength({ max: 25 })
    .withMessage('Phone number is too long'),
  body('address.street').optional().trim().isLength({ max: 200 }),
  body('address.city').optional().trim().isLength({ max: 80 }),
  body('address.state').optional().trim().isLength({ max: 80 }),
  body('address.postalCode').optional().trim().isLength({ max: 20 }),
  body('address.country').optional().trim().isLength({ max: 80 }),
  validateRequest,
];

export const productValidator = [
  body('title').trim().notEmpty().withMessage('Product title is required').isLength({ max: 160 }),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('price').isFloat({ min: 1 }).withMessage('Price must be greater than 0'),
  body('discountPercentage')
    .optional()
    .isFloat({ min: 0, max: 95 })
    .withMessage('Discount must be between 0 and 95'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('thumbnail').trim().isURL().withMessage('Valid thumbnail URL is required'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  validateRequest,
];

export const reviewValidator = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment')
    .trim()
    .notEmpty()
    .withMessage('Review comment is required')
    .isLength({ min: 3, max: 1000 })
    .withMessage('Comment must be between 3 and 1000 characters'),
  body('title').optional().trim().isLength({ max: 120 }),
  validateRequest,
];

export const cartItemValidator = [
  body('productId').isMongoId().withMessage('Valid product ID is required'),
  body('quantity')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Quantity must be between 1 and 50'),
  validateRequest,
];

export const orderValidator = [
  body('shippingAddress.fullName').trim().notEmpty().withMessage('Full name is required'),
  body('shippingAddress.phone').trim().notEmpty().withMessage('Phone number is required'),
  body('shippingAddress.street').trim().notEmpty().withMessage('Street address is required'),
  body('shippingAddress.city').trim().notEmpty().withMessage('City is required'),
  body('shippingAddress.state').trim().notEmpty().withMessage('State is required'),
  body('shippingAddress.postalCode').trim().notEmpty().withMessage('Postal code is required'),
  body('paymentMethod')
    .isIn(['COD', 'TEST_CARD'])
    .withMessage('Payment method must be COD or TEST_CARD'),
  validateRequest,
];

export const aiChatValidator = [
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Please enter a question for Enera AI')
    .isLength({ max: 1000 })
    .withMessage('Message cannot exceed 1000 characters'),
  validateRequest,
];
