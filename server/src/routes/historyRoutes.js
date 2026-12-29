import { Router } from 'express';
import { param } from 'express-validator';
import { getHistory, deleteHistoryItem } from '../controllers/historyController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(protect);

router.get('/', getHistory);

router.delete(
  '/:type/:id',
  [
    param('type').isIn(['url', 'email', 'quiz']).withMessage('Type must be url, email, or quiz.'),
    param('id').isMongoId().withMessage('Invalid record ID.'),
  ],
  validateRequest,
  deleteHistoryItem
);

export default router;
