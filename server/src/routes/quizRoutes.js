import { Router } from 'express';
import { body } from 'express-validator';
import {
  getQuestions,
  checkSingleAnswer,
  submitQuiz,
  getQuizResults,
} from '../controllers/quizController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(protect);

router.get('/questions', getQuestions);

router.post(
  '/check-answer',
  [
    body('questionId').isInt({ min: 1 }).withMessage('Valid questionId is required.'),
    body('selectedIndex').isInt({ min: 0, max: 10 }).withMessage('Valid selectedIndex is required.'),
  ],
  validateRequest,
  checkSingleAnswer
);

router.post(
  '/submit',
  [
    body('answers').isArray({ min: 1 }).withMessage('Answers array is required.'),
    body('answers.*.questionId').isInt({ min: 1 }).withMessage('Each answer must include a valid questionId.'),
    body('answers.*.selectedIndex').isInt({ min: -1, max: 10 }).withMessage('Each answer must include a valid selectedIndex.'),
    body('durationSeconds').optional().isInt({ min: 0, max: 7200 }),
  ],
  validateRequest,
  submitQuiz
);

router.get('/results', getQuizResults);

export default router;
