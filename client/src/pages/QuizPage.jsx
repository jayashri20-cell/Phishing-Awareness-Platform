import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BrainCircuit,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowLeft,
  Award,
  Trophy,
} from 'lucide-react';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorAlert from '../components/ui/ErrorAlert';
import { quizAPI, extractApiError } from '../services/api';

const QuizPage = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [startedAt, setStartedAt] = useState(null);

  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      try {
        const { data } = await quizAPI.getQuestions();
        setQuestions(data.questions || []);
      } catch (err) {
        setError(extractApiError(err, 'Could not load quiz questions.'));
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, []);

  const currentQuestion = questions[currentIndex];
  const currentEntry = currentQuestion ? answers[currentQuestion.id] : null;
  const answeredCount = Object.keys(answers).length;
  const correctSoFar = Object.values(answers).filter((a) => a.feedback?.isCorrect).length;

  const startQuiz = () => {
    setAnswers({});
    setCurrentIndex(0);
    setError('');
    setStartedAt(Date.now());
    setStarted(true);
  };

  const handleSelectOption = async (optionIdx) => {
    if (!currentQuestion || currentEntry || checking) return;
    setError('');
    setChecking(true);

    try {
      const { data } = await quizAPI.checkAnswer({
        questionId: currentQuestion.id,
        selectedIndex: optionIdx,
      });

      setAnswers((prev) => ({
        ...prev,
        [currentQuestion.id]: {
          selectedIndex: optionIdx,
          feedback: data,
        },
      }));
    } catch (err) {
      setError(extractApiError(err, 'Could not verify answer. Please try again.'));
    } finally {
      setChecking(false);
    }
  };

  const handleSubmitQuiz = async () => {
    setError('');
    setSubmitting(true);

    const payloadAnswers = questions.map((q) => ({
      questionId: q.id,
      selectedIndex: answers[q.id]?.selectedIndex ?? -1,
    }));
    const durationSeconds = startedAt ? Math.round((Date.now() - startedAt) / 1000) : 0;

    try {
      const { data } = await quizAPI.submit({
        answers: payloadAnswers,
        durationSeconds,
      });
      navigate('/quiz-results', { state: { result: data.result } });
    } catch (err) {
      setError(extractApiError(err, 'Failed to submit quiz results.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Preparing phishing awareness quiz..." />;

  if (!started) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="cyber-card relative overflow-hidden p-8 text-center">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-navy-900 to-teal-500" />
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-teal-200 bg-teal-50 text-teal-700">
            <BrainCircuit className="h-8 w-8" />
          </div>
          <h2 className="mt-5 text-3xl font-extrabold text-navy-950">Phishing Awareness Quiz</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
            Answer <strong className="text-navy-950">{questions.length} scenario-based questions</strong> covering
            URL inspection, spoofed emails, MFA protection, attachments, and incident response. When finished,
            you&apos;ll be redirected to your dedicated <strong className="text-teal-700">Quiz Results</strong> page.
          </p>

          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            {[
              { label: 'Questions', value: `${questions.length} MCQs` },
              { label: 'Pass Target', value: '70%+' },
              { label: 'Grading', value: 'Instant' },
            ].map((item) => (
              <div key={item.label} className="cyber-panel p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{item.label}</p>
                <p className="mt-1 text-lg font-extrabold text-teal-700">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-5">
            <ErrorAlert message={error} onDismiss={() => setError('')} />
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={startQuiz}
              disabled={questions.length === 0}
              className="btn-primary px-8 py-3 text-base"
            >
              Start Quiz
              <ArrowRight className="h-4 w-4" />
            </button>
            <Link to="/quiz-results" className="btn-secondary px-5 py-3">
              <Trophy className="h-4 w-4" />
              View Past Results
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);
  const allAnswered = answeredCount === questions.length;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="cyber-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-teal-700">
            Question {currentIndex + 1} of {questions.length}
          </span>
          <div className="flex items-center gap-4 text-slate-600">
            <span>Answered: {answeredCount}/{questions.length}</span>
            <span className="font-bold text-emerald-700">Correct: {correctSoFar}</span>
          </div>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-gradient-to-r from-navy-900 to-teal-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {currentQuestion && (
        <div className="cyber-card p-6 sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="section-eyebrow">{currentQuestion.category}</span>
            <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
              {currentQuestion.difficulty}
            </span>
          </div>

          <h3 className="mt-4 text-lg font-bold leading-snug text-navy-950 sm:text-xl">
            {currentQuestion.question}
          </h3>

          <div className="mt-5 space-y-2.5">
            {currentQuestion.options.map((opt, idx) => {
              const feedback = currentEntry?.feedback;
              const isSelected = currentEntry?.selectedIndex === idx;
              const isCorrectOption = feedback?.correctIndex === idx;

              let style =
                'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-teal-500 hover:bg-teal-50/60';

              if (feedback) {
                if (isCorrectOption) {
                  style = 'border-emerald-400 bg-emerald-50 text-emerald-950';
                } else if (isSelected && !feedback.isCorrect) {
                  style = 'border-rose-400 bg-rose-50 text-rose-950';
                } else {
                  style = 'border-slate-200 bg-slate-50/40 text-slate-400';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={Boolean(feedback) || checking}
                  onClick={() => handleSelectOption(idx)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-sm font-medium transition-all ${style}`}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-current/25 font-mono text-xs font-bold">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="flex-1">{opt}</span>
                  {feedback && isCorrectOption && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />}
                  {feedback && isSelected && !feedback.isCorrect && <XCircle className="h-5 w-5 shrink-0 text-rose-600" />}
                </button>
              );
            })}
          </div>

          {currentEntry?.feedback && (
            <div
              className={`mt-4 rounded-xl border p-4 text-xs leading-relaxed ${
                currentEntry.feedback.isCorrect
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-rose-200 bg-rose-50 text-rose-900'
              }`}
            >
              <p className="text-sm font-bold">
                {currentEntry.feedback.isCorrect ? 'Correct!' : 'Incorrect'}
              </p>
              <p className="mt-1 text-slate-700">{currentEntry.feedback.explanation}</p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="btn-secondary py-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </button>

            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                disabled={!currentEntry}
                onClick={() => setCurrentIndex((i) => i + 1)}
                className="btn-primary py-2"
              >
                Next Question
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!allAnswered || submitting}
                onClick={handleSubmitQuiz}
                className="btn-primary py-2"
              >
                <Award className="h-4 w-4" />
                {submitting ? 'Grading...' : 'Submit & Open Quiz Results'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizPage;
