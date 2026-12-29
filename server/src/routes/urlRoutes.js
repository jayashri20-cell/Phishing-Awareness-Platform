import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  checkUrl,
  getUrlAnalyses,
  getUrlAnalysisById,
  deleteUrlAnalysis,
} from '../controllers/urlController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(protect);

router.post(
  '/analyze',
  [
    body('url')
      .isString()
      .withMessage('URL must be a text string.')
      .trim()
      .notEmpty()
      .withMessage('Please enter a URL to analyze.')
      .isLength({ max: 2048 })
      .withMessage('URL cannot exceed 2,048 characters.'),
  ],
  validateRequest,
  checkUrl
);

router.get('/', getUrlAnalyses);

router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid analysis ID.')],
  validateRequest,
  getUrlAnalysisById
);

router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid analysis ID.')],
  validateRequest,
  deleteUrlAnalysis
);

export default router;
