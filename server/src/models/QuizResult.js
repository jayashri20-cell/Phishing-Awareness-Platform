import mongoose from 'mongoose';

const quizAnswerSchema = new mongoose.Schema(
  {
    questionId: { type: Number, required: true },
    question: { type: String, required: true },
    category: { type: String, required: true },
    selectedIndex: { type: Number, required: true },
    correctIndex: { type: Number, required: true },
    isCorrect: { type: Boolean, required: true },
    explanation: { type: String, required: true },
  },
  { _id: false }
);

const categoryBreakdownSchema = new mongoose.Schema(
  {
    category: { type: String, required: true },
    correct: { type: Number, required: true },
    total: { type: Number, required: true },
    percentage: { type: Number, required: true },
  },
  { _id: false }
);

const quizResultSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
    },
    totalQuestions: {
      type: Number,
      required: true,
      min: 1,
    },
    percentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    passed: {
      type: Boolean,
      required: true,
    },
    level: {
      type: String,
      enum: ['Beginner', 'Developing', 'Proficient', 'Cyber Defender'],
      required: true,
    },
    durationSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },
    categoryBreakdown: {
      type: [categoryBreakdownSchema],
      default: [],
    },
    answers: {
      type: [quizAnswerSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: 'quiz_results',
  }
);

quizResultSchema.index({ user: 1, createdAt: -1 });

const QuizResult = mongoose.model('QuizResult', quizResultSchema);
export default QuizResult;
