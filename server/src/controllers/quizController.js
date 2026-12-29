import QuizResult from '../models/QuizResult.js';
import {
  QUIZ_QUESTIONS,
  getPublicQuizQuestions,
  gradeQuizSubmission,
} from '../utils/quizQuestions.js';

export const getQuestions = async (_req, res) => {
  const questions = getPublicQuizQuestions();
  return res.status(200).json({
    success: true,
    totalQuestions: questions.length,
    passingPercentage: 70,
    questions,
  });
};

export const checkSingleAnswer = async (req, res) => {
  const { questionId, selectedIndex } = req.body;
  const question = QUIZ_QUESTIONS.find((q) => q.id === Number(questionId));

  if (!question) {
    return res.status(404).json({
      success: false,
      message: 'Quiz question not found.',
    });
  }

  const isCorrect = Number(selectedIndex) === question.correctIndex;
  return res.status(200).json({
    success: true,
    questionId: question.id,
    selectedIndex: Number(selectedIndex),
    correctIndex: question.correctIndex,
    isCorrect,
    explanation: question.explanation,
  });
};

export const submitQuiz = async (req, res, next) => {
  try {
    const { answers, durationSeconds } = req.body;
    const graded = gradeQuizSubmission(answers);

    const saved = await QuizResult.create({
      user: req.user._id,
      durationSeconds: Math.max(0, Math.min(7200, Math.round(Number(durationSeconds) || 0))),
      ...graded,
    });

    return res.status(201).json({
      success: true,
      message: graded.passed
        ? 'Congratulations! You passed the phishing awareness quiz.'
        : 'Quiz completed. Review the explanations to strengthen your skills.',
      result: saved,
    });
  } catch (err) {
    return next(err);
  }
};

export const getQuizResults = async (req, res, next) => {
  try {
    const results = await QuizResult.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30);

    return res.status(200).json({
      success: true,
      items: results,
    });
  } catch (err) {
    return next(err);
  }
};
