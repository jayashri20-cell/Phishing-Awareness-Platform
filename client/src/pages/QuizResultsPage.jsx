import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Trophy,
  Award,
  CheckCircle2,
  XCircle,
  Clock,
  RotateCcw,
  Trash2,
  Calendar,
  BrainCircuit,
  ShieldCheck,
  BarChart3,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorAlert from '../components/ui/ErrorAlert';
import EmptyState from '../components/ui/EmptyState';
import { quizAPI, historyAPI, extractApiError } from '../services/api';

const formatDate = (iso) =>
  new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const QuizResultsPage = () => {
  const location = useLocation();
  const newlyCompleted = location.state?.result || null;

  const [results, setResults] = useState([]);
  const [selectedId, setSelectedId] = useState(newlyCompleted?._id || null);
  const [viewMode, setViewMode] = useState('breakdown');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState('');

  const loadResults = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await quizAPI.getResults();
      const items = data.items || [];
      setResults(items);

      if (newlyCompleted?._id) {
        setSelectedId(newlyCompleted._id);
      } else if (items.length > 0 && !selectedId) {
        setSelectedId(items[0]._id);
      }
    } catch (err) {
      setError(extractApiError(err, 'Failed to load quiz results.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResults();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDelete = async (id) => {
    setDeletingId(id);
    setError('');
    try {
      await historyAPI.remove('quiz', id);
      const remaining = results.filter((r) => r._id !== id);
      setResults(remaining);
      if (selectedId === id) {
        setSelectedId(remaining[0]?._id || null);
      }
    } catch (err) {
      setError(extractApiError(err, 'Failed to delete quiz attempt.'));
    } finally {
      setDeletingId('');
    }
  };

  if (loading) return <LoadingSpinner label="Loading quiz results..." />;

  const activeResult =
    results.find((r) => r._id === selectedId) ||
    newlyCompleted ||
    results[0] ||
    null;

  const bestScore = results.length ? Math.max(...results.map((r) => r.percentage)) : 0;
  const avgScore = results.length
    ? Math.round(results.reduce((sum, r) => sum + r.percentage, 0) / results.length)
    : 0;
  const passCount = results.filter((r) => r.passed).length;

  const chartData = [...results]
    .slice(0, 10)
    .reverse()
    .map((item, idx) => ({
      label: `#${idx + 1}`,
      percentage: item.percentage,
    }));

  if (!activeResult) {
    return (
      <div className="cyber-card p-8">
        <EmptyState
          icon={Trophy}
          title="No quiz results yet"
          description="Complete the 18-question Phishing Awareness Quiz to view your score breakdown, rank, and detailed answer explanations here."
          action={
            <Link to="/quiz" className="btn-primary">
              <BrainCircuit className="h-4 w-4" />
              Start Awareness Quiz
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-teal-100/70 blur-2xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border ${
                activeResult.passed
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-amber-200 bg-amber-50 text-amber-700'
              }`}
            >
              <Award className="h-8 w-8" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="section-eyebrow">
                  <Trophy className="h-3 w-3" />
                  Rank: {activeResult.level}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                    activeResult.passed
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-amber-200 bg-amber-50 text-amber-800'
                  }`}
                >
                  {activeResult.passed ? 'Passed' : 'Needs Review'}
                </span>
              </div>
              <h2 className="mt-2.5 text-2xl font-extrabold text-navy-950 sm:text-3xl">
                {activeResult.score} / {activeResult.totalQuestions} Correct ({activeResult.percentage}%)
              </h2>
              <div className="mt-1.5 flex flex-wrap gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-teal-600" />
                  Duration: {Math.floor((activeResult.durationSeconds || 0) / 60)}m {(activeResult.durationSeconds || 0) % 60}s
                </span>
                {activeResult.createdAt && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-teal-600" />
                    {formatDate(activeResult.createdAt)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="cyber-panel px-3.5 py-2">
                <p className="text-sm font-extrabold text-teal-700">{bestScore}%</p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Best</p>
              </div>
              <div className="cyber-panel px-3.5 py-2">
                <p className="text-sm font-extrabold text-navy-950">{avgScore}%</p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Average</p>
              </div>
              <div className="cyber-panel px-3.5 py-2">
                <p className="text-sm font-extrabold text-emerald-700">
                  {passCount}/{results.length}
                </p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Passed</p>
              </div>
            </div>

            <Link to="/quiz" className="btn-primary self-center">
              <RotateCcw className="h-4 w-4" />
              Retake Quiz
            </Link>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={() => setViewMode('breakdown')}
            className={viewMode === 'breakdown' ? 'cyber-tab-active' : 'cyber-tab-idle'}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Score Breakdown
          </button>
          <button
            type="button"
            onClick={() => setViewMode('review')}
            className={viewMode === 'review' ? 'cyber-tab-active' : 'cyber-tab-idle'}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Answer Review ({activeResult.answers?.length || 0})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('history')}
            className={viewMode === 'history' ? 'cyber-tab-active' : 'cyber-tab-idle'}
          >
            <Calendar className="h-3.5 w-3.5" />
            All Attempts ({results.length})
          </button>
        </div>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {viewMode === 'breakdown' && (
        <div className="grid gap-5 lg:grid-cols-5">
          <div className="cyber-card p-6 lg:col-span-3">
            <h3 className="text-base font-bold text-navy-950">Category Performance</h3>
            <p className="mt-0.5 text-xs text-slate-500">Accuracy across each phishing defense topic</p>
            <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
              {(activeResult.categoryBreakdown || []).map((cat) => (
                <div key={cat.category} className="cyber-panel p-4">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-navy-950">{cat.category}</span>
                    <span className="font-mono font-bold text-teal-700">
                      {cat.correct}/{cat.total} ({cat.percentage}%)
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        cat.percentage >= 70
                          ? 'bg-emerald-500'
                          : cat.percentage >= 50
                          ? 'bg-amber-500'
                          : 'bg-rose-500'
                      }`}
                      style={{ width: `${cat.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="cyber-card p-6 lg:col-span-2">
            <h3 className="text-base font-bold text-navy-950">Progress Trend</h3>
            <p className="mt-0.5 text-xs text-slate-500">Scores across your recent attempts</p>
            <div className="mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fill: '#475569', fontSize: 12 }} stroke="#cbd5e1" />
                  <YAxis domain={[0, 100]} tick={{ fill: '#475569', fontSize: 12 }} stroke="#cbd5e1" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderColor: '#cbd5e1',
                      borderRadius: 10,
                      fontSize: 12,
                      color: '#0f172a',
                    }}
                    formatter={(val) => [`${val}%`, 'Score']}
                  />
                  <Bar dataKey="percentage" fill="#0d9488" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'review' && (
        <div className="cyber-card p-6">
          <h3 className="text-base font-bold text-navy-950">Detailed Answer Review</h3>
          <p className="mt-0.5 text-xs text-slate-500">Explanations for every question from the selected attempt</p>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {(activeResult.answers || []).map((item, idx) => (
              <div
                key={item.questionId}
                className={`rounded-xl border p-4 ${
                  item.isCorrect
                    ? 'border-emerald-200 bg-emerald-50/70'
                    : 'border-rose-200 bg-rose-50/70'
                }`}
              >
                <div className="flex items-start gap-3">
                  {item.isCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  ) : (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Q{idx + 1} • {item.category}
                    </p>
                    <p className="mt-1 text-sm font-bold text-navy-950">{item.question}</p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-700">{item.explanation}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {viewMode === 'history' && (
        <div className="cyber-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="cyber-table">
              <thead>
                <tr>
                  <th>Score</th>
                  <th>Rank</th>
                  <th>Status</th>
                  <th>Duration</th>
                  <th>Date</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {results.map((item) => (
                  <tr
                    key={item._id}
                    className={item._id === activeResult._id ? 'bg-teal-50/60' : ''}
                  >
                    <td className="font-mono text-sm font-bold text-navy-950">
                      {item.score}/{item.totalQuestions} ({item.percentage}%)
                    </td>
                    <td className="text-xs font-bold text-teal-700">{item.level}</td>
                    <td>
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          item.passed
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-amber-200 bg-amber-50 text-amber-800'
                        }`}
                      >
                        {item.passed ? 'Passed' : 'Needs Review'}
                      </span>
                    </td>
                    <td className="font-mono text-xs text-slate-600">
                      {Math.floor((item.durationSeconds || 0) / 60)}m {(item.durationSeconds || 0) % 60}s
                    </td>
                    <td className="whitespace-nowrap text-xs text-slate-500">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="whitespace-nowrap text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(item._id);
                          setViewMode('breakdown');
                        }}
                        className="mr-2 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-800 hover:bg-teal-100"
                      >
                        Inspect
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === item._id}
                        onClick={() => handleDelete(item._id)}
                        className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100 disabled:opacity-50"
                        aria-label="Delete attempt"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
};

export default QuizResultsPage;
