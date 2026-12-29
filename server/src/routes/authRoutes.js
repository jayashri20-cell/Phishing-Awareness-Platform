import { Router } from 'express';
import { body } from 'express-validator';
import rateLimit from 'express-rate-limit';
import {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  changePassword,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again after 15 minutes.',
  },
});

const strongPasswordRule = (field) =>
  body(field)
    .isString()
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be between 8 and 128 characters.')
    .matches(/[a-z]/)
    .withMessage('Password must include at least one lowercase letter.')
    .matches(/[A-Z]/)
    .withMessage('Password must include at least one uppercase letter.')
    .matches(/\d/)
    .withMessage('Password must include at least one number.');

router.post(
  '/register',
  authLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters.'),
    body('email').trim().isEmail().withMessage('Please provide a valid email address.').normalizeEmail(),
    strongPasswordRule('password'),
    body('organization').optional().trim().isLength({ max: 100 }).withMessage('Organization cannot exceed 100 characters.'),
    body('jobTitle').optional().trim().isLength({ max: 80 }).withMessage('Job title cannot exceed 80 characters.'),
  ],
  validateRequest,
  register
);

router.post(
  '/login',
  authLimiter,
  [
    body('email').trim().isEmail().withMessage('Please provide a valid email address.').normalizeEmail(),
    body('password').isString().notEmpty().withMessage('Password is required.'),
  ],
  validateRequest,
  login
);

router.post('/logout', protect, logout);
router.get('/me', protect, getMe);

router.put(
  '/profile',
  protect,
  [
    body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters.'),
    body('organization').optional().trim().isLength({ max: 100 }).withMessage('Organization cannot exceed 100 characters.'),
    body('jobTitle').optional().trim().isLength({ max: 80 }).withMessage('Job title cannot exceed 80 characters.'),
    body('bio').optional().trim().isLength({ max: 300 }).withMessage('Bio cannot exceed 300 characters.'),
  ],
  validateRequest,
  updateProfile
);

router.put(
  '/change-password',
  protect,
  authLimiter,
  [
    body('currentPassword').isString().notEmpty().withMessage('Current password is required.'),
    strongPasswordRule('newPassword'),
  ],
  validateRequest,
  changePassword
);

export default router;
