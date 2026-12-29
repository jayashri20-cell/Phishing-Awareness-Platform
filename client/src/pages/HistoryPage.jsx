import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  History,
  Link2,
  MailWarning,
  Trophy,
  Trash2,
  Search,
  Eye,
  X,
  Calendar,
} from 'lucide-react';
import RiskBadge from '../components/ui/RiskBadge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorAlert from '../components/ui/ErrorAlert';
import EmptyState from '../components/ui/EmptyState';
import { historyAPI, extractApiError } from '../services/api';

const formatDate = (iso) =>
  new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const HistoryPage = () => {
  const [tab, setTab] = useState('url');
  const [riskFilter, setRiskFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [data, setData] = useState({
    urls: [],
    emails: [],
    counts: { urls: 0, emails: 0, quizzes: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [deletingId, setDeletingId] = useState('');

  const loadHistory = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await historyAPI.getAll({
        type: 'all',
        riskLevel: riskFilter,
        search: search.trim(),
      });
      setData({
        urls: res.data.urls || [],
        emails: res.data.emails || [],
        counts: res.data.counts || { urls: 0, emails: 0, quizzes: 0 },
      });
    } catch (err) {
      setError(extractApiError(err, 'Failed to load analysis history.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(loadHistory, 180);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [riskFilter, search]);

  const handleDelete = async (type, id) => {
    setDeletingId(id);
    setError('');
    try {
      await historyAPI.remove(type, id);
      if (selected?.item?._id === id) setSelected(null);
      await loadHistory();
    } catch (err) {
      setError(extractApiError(err, 'Failed to delete record.'));
    } finally {
      setDeletingId('');
    }
  };

  return (
    <>
      <div className="page-header">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="section-eyebrow">
              <History className="h-3 w-3" />
              Scan Audit Log
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-navy-950">Analysis History</h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Review, search, and manage your saved URL and email security scans.
            </p>
          </div>
          <Link to="/quiz-results" className="btn-secondary shrink-0 py-2">
            <Trophy className="h-4 w-4" />
            Quiz Results ({data.counts.quizzes})
          </Link>
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t border-slate-200 pt-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTab('url')}
              className={tab === 'url' ? 'cyber-tab-active' : 'cyber-tab-idle'}
            >
              <Link2 className="h-3.5 w-3.5" />
              URL Analyses
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  tab === 'url' ? 'bg-white/20 text-white' : 'bg-slate-100 text-navy-900'
                }`}
              >
                {data.counts.urls}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setTab('email')}
              className={tab === 'email' ? 'cyber-tab-active' : 'cyber-tab-idle'}
            >
              <MailWarning className="h-3.5 w-3.5" />
              Email Analyses
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  tab === 'email' ? 'bg-white/20 text-white' : 'bg-slate-100 text-navy-900'
                }`}
              >
                {data.counts.emails}
              </span>
            </button>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                className="cyber-input py-2 pl-9 text-xs sm:w-56"
                placeholder="Search domain, subject..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="cyber-select py-2 text-xs sm:w-44"
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              aria-label="Filter by risk level"
            >
              <option value="all">All Risk Levels</option>
              <option value="high">High Risk</option>
              <option value="suspicious">Suspicious</option>
              <option value="low">Low Risk</option>
              <option value="safe">Safe-Looking</option>
            </select>
          </div>
        </div>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {loading ? (
        <LoadingSpinner label="Loading saved scan records..." />
      ) : (
        <div className="cyber-card overflow-hidden">
          {tab === 'url' &&
            (data.urls.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={Link2}
                  title="No URL analyses found"
                  description="Run a scan in the URL Checker or clear your search/filter."
                  action={
                    <Link to="/url-checker" className="btn-primary py-2">
                      Open URL Checker
                    </Link>
                  }
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="cyber-table">
                  <thead>
                    <tr>
                      <th>Domain / URL</th>
                      <th>Risk Level</th>
                      <th>Score</th>
                      <th>Date</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.urls.map((item) => (
                      <tr key={item._id}>
                        <td className="max-w-sm">
                          <p className="truncate font-bold text-navy-950">{item.domain || 'N/A'}</p>
                          <p className="truncate font-mono text-[11px] text-slate-500">
                            {item.originalUrl}
                          </p>
                        </td>
                        <td>
                          <RiskBadge level={item.riskLevel} />
                        </td>
                        <td className="font-mono text-xs font-bold text-navy-900">
                          {item.riskScore}/100
                        </td>
                        <td className="whitespace-nowrap text-xs text-slate-500">
                          {formatDate(item.createdAt)}
                        </td>
                        <td className="whitespace-nowrap text-right">
                          <button
                            type="button"
                            onClick={() => setSelected({ type: 'url', item })}
                            className="mr-2 rounded-lg border border-teal-200 bg-teal-50 p-1.5 text-teal-700 transition hover:bg-teal-100"
                            aria-label="View details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === item._id}
                            onClick={() => handleDelete('url', item._id)}
                            className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
                            aria-label="Delete record"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}

          {tab === 'email' &&
            (data.emails.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={MailWarning}
                  title="No email analyses found"
                  description="Paste an email in the Email Checker to analyze and save it here."
                  action={
                    <Link to="/email-checker" className="btn-primary py-2">
                      Open Email Checker
                    </Link>
                  }
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="cyber-table">
                  <thead>
                    <tr>
                      <th>Subject / Sender</th>
                      <th>Risk Level</th>
                      <th>Score</th>
                      <th>Date</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.emails.map((item) => (
                      <tr key={item._id}>
                        <td className="max-w-sm">
                          <p className="truncate font-bold text-navy-950">{item.subject}</p>
                          <p className="truncate text-[11px] text-slate-500">
                            {item.sender || 'No sender specified'}
                          </p>
                        </td>
                        <td>
                          <RiskBadge level={item.riskLevel} />
                        </td>
                        <td className="font-mono text-xs font-bold text-navy-900">
                          {item.riskScore}/100
                        </td>
                        <td className="whitespace-nowrap text-xs text-slate-500">
                          {formatDate(item.createdAt)}
                        </td>
                        <td className="whitespace-nowrap text-right">
                          <button
                            type="button"
                            onClick={() => setSelected({ type: 'email', item })}
                            className="mr-2 rounded-lg border border-teal-200 bg-teal-50 p-1.5 text-teal-700 transition hover:bg-teal-100"
                            aria-label="View details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === item._id}
                            onClick={() => handleDelete('email', item._id)}
                            className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
                            aria-label="Delete record"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4 backdrop-blur-sm">
          <div className="cyber-card max-h-[85vh] w-full max-w-2xl overflow-y-auto p-6">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <RiskBadge level={selected.item.riskLevel} />
                  <span className="font-mono text-xs font-bold text-navy-900">
                    {selected.item.riskScore}/100
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-navy-950">
                  {selected.type === 'url'
                    ? selected.item.domain || 'URL Analysis'
                    : selected.item.subject}
                </h3>
                <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDate(selected.item.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg border border-slate-300 bg-white p-1.5 text-slate-600 hover:border-teal-500 hover:text-navy-950"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {selected.type === 'url' ? (
                <div className="cyber-panel p-3.5 font-mono text-xs text-navy-900 break-all">
                  {selected.item.originalUrl}
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs text-slate-500">
                    Sender:{' '}
                    <span className="font-mono font-semibold text-navy-900">
                      {selected.item.sender || 'Not specified'}
                    </span>
                  </p>
                  <div className="cyber-panel whitespace-pre-wrap p-3.5 text-xs leading-relaxed text-slate-700">
                    {selected.item.contentPreview}
                  </div>
                </div>
              )}

              <div>
                <h4 className="text-sm font-bold text-navy-950">
                  Findings ({selected.item.findings?.length || 0})
                </h4>
                <div className="mt-2 space-y-2">
                  {(selected.item.findings || []).map((f, idx) => (
                    <div key={`${f.code}-${idx}`} className="cyber-panel p-3 text-xs">
                      <p className="font-bold text-navy-950">{f.title}</p>
                      <p className="mt-1 text-slate-600">{f.description}</p>
                    </div>
                  ))}
                  {(!selected.item.findings || selected.item.findings.length === 0) && (
                    <p className="text-xs font-medium text-emerald-700">No major red flags recorded.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default HistoryPage;
