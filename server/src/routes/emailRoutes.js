import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  checkEmail,
  getEmailAnalyses,
  getEmailAnalysisById,
  deleteEmailAnalysis,
} from '../controllers/emailController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(protect);

router.post(
  '/analyze',
  [
    body('subject').optional().isString().isLength({ max: 300 }).withMessage('Subject cannot exceed 300 characters.'),
    body('sender').optional().isString().isLength({ max: 254 }).withMessage('Sender cannot exceed 254 characters.'),
    body('content')
      .isString()
      .withMessage('Email content must be text.')
      .trim()
      .isLength({ min: 10, max: 15000 })
      .withMessage('Email content must be between 10 and 15,000 characters.'),
  ],
  validateRequest,
  checkEmail
);

router.get('/', getEmailAnalyses);

router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid analysis ID.')],
  validateRequest,
  getEmailAnalysisById
);

router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid analysis ID.')],
  validateRequest,
  deleteEmailAnalysis
);

export default router;
