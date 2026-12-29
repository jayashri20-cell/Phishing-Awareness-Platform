import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Link2,
  ShieldCheck,
  ShieldAlert,
  BrainCircuit,
  MailWarning,
  ArrowRight,
  Clock,
  Award,
  Activity,
  RefreshCw,
  BookOpen,
  Trophy,
  History,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import StatCard from '../components/ui/StatCard';
import RiskBadge from '../components/ui/RiskBadge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorAlert from '../components/ui/ErrorAlert';
import EmptyState from '../components/ui/EmptyState';
import { dashboardAPI, extractApiError } from '../services/api';
import { useAuth } from '../context/AuthContext';

const formatTimeAgo = (iso) => {
  const diffSec = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const QUICK_MODULES = [
  { to: '/url-checker', title: 'URL Checker', desc: 'Inspect links safely', icon: Link2, accent: 'text-teal-700 border-teal-200 bg-teal-50' },
  { to: '/email-checker', title: 'Email Checker', desc: 'Detect scam patterns', icon: MailWarning, accent: 'text-navy-800 border-navy-100 bg-navy-50' },
  { to: '/awareness', title: 'Awareness', desc: 'Examples & tips', icon: BookOpen, accent: 'text-emerald-700 border-emerald-200 bg-emerald-50' },
  { to: '/quiz', title: 'Take Quiz', desc: '18 security MCQs', icon: BrainCircuit, accent: 'text-amber-700 border-amber-200 bg-amber-50' },
];

const DashboardPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSummary = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await dashboardAPI.getSummary();
      setData(res.data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load dashboard metrics.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  if (loading) return <LoadingSpinner label="Loading security telemetry..." />;

  const stats = data?.stats || {
    totalUrlsAnalyzed: 0,
    safeLookingUrls: 0,
    suspiciousUrls: 0,
    totalEmailsAnalyzed: 0,
    suspiciousEmails: 0,
    totalQuizzes: 0,
    bestQuizScore: 0,
    avgQuizScore: 0,
    awarenessProgress: 0,
    awarenessRank: 'New Recruit',
  };

  const pieData = (data?.riskDistribution || []).filter((d) => d.value > 0);
  const trendData = data?.activityTrend || [];
  const recent = (data?.recentActivities || []).slice(0, 5);

  return (
    <>
      <div className="page-header">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-teal-100/70 blur-2xl" />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="section-eyebrow">
              <Award className="h-3 w-3" />
              Rank: {stats.awarenessRank}
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-navy-950">
              Welcome back, {user?.name?.split(' ')[0] || 'Defender'}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              High-level summary of your phishing scans, risk ratios, and training progress.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/url-checker" className="btn-primary py-2">
              <Link2 className="h-4 w-4" />
              Scan URL
            </Link>
            <Link to="/quiz-results" className="btn-secondary py-2">
              <Trophy className="h-4 w-4" />
              Quiz Results
            </Link>
            <button
              type="button"
              onClick={fetchSummary}
              className="rounded-xl border border-slate-300 bg-white p-2 text-slate-600 transition hover:border-teal-500 hover:bg-teal-50 hover:text-teal-700"
              aria-label="Refresh dashboard"
              title="Refresh stats"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-5 border-t border-slate-200 pt-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-navy-900">Overall Awareness Progress</span>
            <span className="font-mono font-bold text-teal-700">{stats.awarenessProgress}%</span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-navy-900 via-teal-600 to-teal-400 transition-all duration-700"
              style={{ width: `${stats.awarenessProgress}%` }}
            />
          </div>
        </div>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="URLs Analyzed"
          value={stats.totalUrlsAnalyzed}
          subtitle={`${stats.totalEmailsAnalyzed} email scans logged`}
          icon={Link2}
          accent="cyan"
        />
        <StatCard
          title="Safe-Looking URLs"
          value={stats.safeLookingUrls}
          subtitle="Safe & low-risk verdicts"
          icon={ShieldCheck}
          accent="emerald"
        />
        <StatCard
          title="Suspicious URLs"
          value={stats.suspiciousUrls}
          subtitle={`${stats.suspiciousEmails} suspicious emails`}
          icon={ShieldAlert}
          accent="rose"
        />
        <StatCard
          title="Best Quiz Score"
          value={stats.totalQuizzes > 0 ? `${stats.bestQuizScore}%` : '—'}
          subtitle={
            stats.totalQuizzes > 0
              ? `Avg ${stats.avgQuizScore}% (${stats.totalQuizzes} attempts)`
              : 'Not attempted yet'
          }
          icon={BrainCircuit}
          accent="amber"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="cyber-card p-5 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-navy-950">7-Day Detection Activity</h3>
              <p className="text-xs text-slate-500">Daily URL and email checks recorded</p>
            </div>
            <Activity className="h-4 w-4 text-teal-600" />
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <defs>
                  <linearGradient id="urlGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="emailGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1e4285" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#1e4285" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fill: '#475569', fontSize: 11 }} stroke="#cbd5e1" />
                <YAxis allowDecimals={false} tick={{ fill: '#475569', fontSize: 11 }} stroke="#cbd5e1" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#cbd5e1',
                    borderRadius: 12,
                    color: '#0f172a',
                    fontSize: 12,
                    boxShadow: '0 8px 20px -6px rgba(15,23,42,0.12)',
                  }}
                />
                <Area type="monotone" dataKey="urls" name="URL Scans" stroke="#0d9488" fill="url(#urlGrad)" strokeWidth={2.2} />
                <Area type="monotone" dataKey="emails" name="Email Scans" stroke="#1e4285" fill="url(#emailGrad)" strokeWidth={2.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="cyber-card p-5">
          <h3 className="text-sm font-bold text-navy-950">URL Risk Ratio</h3>
          <p className="text-xs text-slate-500">Breakdown by risk verdict</p>
          {pieData.length === 0 ? (
            <div className="flex h-52 items-center justify-center text-center text-xs text-slate-500">
              Scan a URL to populate chart data.
            </div>
          ) : (
            <>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={44}
                      outerRadius={68}
                      paddingAngle={4}
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#cbd5e1',
                        borderRadius: 10,
                        fontSize: 12,
                        color: '#0f172a',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                {(data?.riskDistribution || []).map((item) => (
                  <div key={item.name} className="cyber-panel flex items-center justify-between px-2.5 py-1.5">
                    <span className="flex items-center gap-1.5 text-slate-700 truncate">
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                      {item.name}
                    </span>
                    <span className="font-bold text-navy-950">{item.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="cyber-card p-5 lg:col-span-2">
          <h3 className="text-sm font-bold text-navy-950">Open a Module</h3>
          <p className="mt-0.5 text-xs text-slate-500">Each tool opens in its own dedicated page</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {QUICK_MODULES.map(({ to, title, desc, icon: Icon, accent }) => (
              <Link
                key={to}
                to={to}
                className="group rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition-all hover:border-teal-400 hover:bg-white hover:shadow-card"
              >
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg border ${accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <p className="mt-2.5 text-xs font-bold text-navy-950 group-hover:text-teal-700">{title}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">{desc}</p>
              </Link>
            ))}
          </div>
        </div>

        <div className="cyber-card p-5 lg:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-navy-950">Recent Activities</h3>
              <p className="text-xs text-slate-500">Latest 5 events across your workspace</p>
            </div>
            <Link to="/history" className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:text-navy-900">
              <History className="h-3.5 w-3.5" />
              Full History
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recent.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No activity yet"
              description="Open URL Checker, Email Checker, or Awareness Quiz to get started."
            />
          ) : (
            <div className="space-y-2">
              {recent.map((act) => {
                const Icon = act.type === 'url' ? Link2 : act.type === 'email' ? MailWarning : BrainCircuit;
                const dest = act.type === 'quiz' ? '/quiz-results' : '/history';
                return (
                  <Link
                    key={`${act.type}-${act.id}`}
                    to={dest}
                    className="cyber-panel flex flex-col gap-2 px-3.5 py-2.5 transition hover:border-teal-400 hover:bg-teal-50/40 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-teal-200 bg-teal-50 text-teal-700">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-navy-950">{act.title}</p>
                        <p className="truncate text-[11px] text-slate-500">
                          {act.type.toUpperCase()} • {formatTimeAgo(act.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2.5 pl-11 sm:pl-0">
                      <span className="font-mono text-[11px] font-bold text-navy-900">
                        {act.type === 'quiz' ? `${act.score}%` : `${act.score}/100`}
                      </span>
                      <RiskBadge level={act.riskLevel} />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default DashboardPage;
