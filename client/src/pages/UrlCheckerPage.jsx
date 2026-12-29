import { useState } from 'react';
import {
  Link2,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Search,
  Lock,
  Globe,
  CheckCircle2,
  Info,
  Sparkles,
} from 'lucide-react';
import RiskBadge, { SEVERITY_STYLES } from '../components/ui/RiskBadge';
import ErrorAlert from '../components/ui/ErrorAlert';
import { urlAPI, extractApiError } from '../services/api';

const SAMPLE_URLS = [
  { label: 'Legitimate Site', url: 'https://www.github.com/features' },
  { label: 'Brand Impersonation', url: 'http://login.paypal.com.account-verify.xyz/signin' },
  { label: 'Raw IP Login', url: 'http://198.51.100.42/webmail/login?verify=true' },
  { label: 'Shortened Link', url: 'https://bit.ly/3xUrgentRefund' },
  { label: '@ Symbol Trick', url: 'https://apple.com@secure-reset-help.top/login' },
  { label: 'Punycode Homograph', url: 'https://xn--pple-43d.com/verify' },
];

const scoreColor = (score) => {
  if (score >= 65) return 'text-rose-600 stroke-rose-500';
  if (score >= 40) return 'text-amber-600 stroke-amber-500';
  if (score >= 20) return 'text-teal-700 stroke-teal-500';
  return 'text-emerald-600 stroke-emerald-500';
};

const UrlCheckerPage = () => {
  const [urlInput, setUrlInput] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError('');

    const trimmed = urlInput.trim();
    if (!trimmed) {
      setError('Please enter a URL to inspect.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await urlAPI.analyze(trimmed);
      setResult(data.analysis);
    } catch (err) {
      setError(extractApiError(err, 'Failed to analyze URL. Check the URL format and try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="flex items-start gap-3 rounded-2xl border border-teal-200 bg-teal-50/90 p-4 text-sm text-teal-900">
        <Lock className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
        <div>
          <p className="font-bold text-navy-950">Offline Static Pattern Inspection</p>
          <p className="mt-0.5 text-xs text-teal-800">
            PhishGuard <strong>never visits, fetches, pings, resolves, or executes</strong> any submitted URL.
            Every link is analyzed purely as text against heuristic phishing rules.
          </p>
        </div>
      </div>

      <div className="page-header">
        <span className="section-eyebrow">
          <Link2 className="h-3 w-3" />
          Static Heuristic Scanner
        </span>
        <h2 className="mt-2.5 text-2xl font-extrabold text-navy-950">Inspect Any Suspicious URL</h2>
        <p className="mt-1 text-xs text-slate-600">
          Detects IP-based URLs, URL shorteners, punycode/homograph characters, embedded &quot;@&quot; tricks,
          excessive subdomains, brand lookalikes, suspicious TLDs, open redirects, and dangerous extensions.
        </p>

        <form onSubmit={handleAnalyze} className="mt-5 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              className="cyber-input flex-1 font-mono text-sm"
              placeholder="https://example.com/login or hxxp://suspicious-domain[.]xyz"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              aria-label="URL to analyze"
            />
            <button type="submit" disabled={loading} className="btn-primary shrink-0 px-6">
              <Search className="h-4 w-4" />
              {loading ? 'Analyzing...' : 'Analyze URL'}
            </button>
          </div>

          <ErrorAlert message={error} onDismiss={() => setError('')} />

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <Sparkles className="h-3 w-3 text-teal-600" />
              Try Sample:
            </span>
            {SAMPLE_URLS.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => {
                  setUrlInput(sample.url);
                  setError('');
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-teal-400 hover:bg-teal-50 hover:text-teal-800"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </form>
      </div>

      {result && (
        <div className="space-y-5">
          <div className="cyber-card p-6">
            <div className="flex flex-col gap-6 md:flex-row md:items-center">
              <div className="relative flex h-28 w-28 shrink-0 items-center justify-center self-center md:self-auto">
                <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="#e2e8f0" strokeWidth="10" />
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={`${Math.min(100, result.riskScore) * 2.64} 264`}
                    className={scoreColor(result.riskScore)}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={`text-2xl font-extrabold ${scoreColor(result.riskScore).split(' ')[0]}`}>
                    {result.riskScore}
                  </span>
                  <span className="text-[10px] font-bold uppercase text-slate-500">/ 100 Risk</span>
                </div>
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <RiskBadge level={result.riskLevel} />
                  <span className="text-xs font-medium text-slate-500">Saved to your Analysis History</span>
                </div>
                <h3 className="text-xl font-bold text-navy-950">{result.verdict}</h3>
                <p className="cyber-panel px-3.5 py-2 font-mono text-xs text-navy-900 break-all">
                  {result.originalUrl}
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-200 pt-5 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { label: 'Base Domain', value: result.domain || 'N/A' },
                { label: 'Protocol', value: result.protocol?.replace(':', '').toUpperCase() || 'N/A' },
                { label: 'URL Length', value: `${result.metadata?.urlLength || 0} chars` },
                { label: 'Subdomains', value: result.metadata?.subdomainCount ?? 0 },
                { label: 'Raw IP Host', value: result.metadata?.hasIpAddress ? 'Yes' : 'No' },
                { label: 'Shortener', value: result.metadata?.isShortener ? 'Yes' : 'No' },
              ].map((meta) => (
                <div key={meta.label} className="cyber-panel px-3 py-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{meta.label}</p>
                  <p className="mt-1 truncate font-mono text-xs font-bold text-navy-950">{meta.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <div className="cyber-card p-6 lg:col-span-2">
              <h4 className="flex items-center gap-2 text-base font-bold text-navy-950">
                <Globe className="h-4 w-4 text-teal-600" />
                Detection Reasons ({result.findings?.length || 0})
              </h4>

              {!result.findings || result.findings.length === 0 ? (
                <div className="mt-4 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
                  <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" />
                  No suspicious static URL patterns were triggered by our rule engine.
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {result.findings.map((finding, idx) => (
                    <div key={`${finding.code}-${idx}`} className="cyber-panel p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {finding.severity === 'info' ? (
                            <Info className="h-4 w-4 text-slate-500" />
                          ) : finding.severity === 'low' ? (
                            <AlertTriangle className="h-4 w-4 text-teal-600" />
                          ) : (
                            <ShieldAlert className="h-4 w-4 text-rose-600" />
                          )}
                          <span className="text-sm font-bold text-navy-950">{finding.title}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-medium text-slate-500">{finding.category}</span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${
                              SEVERITY_STYLES[finding.severity] || SEVERITY_STYLES.info
                            }`}
                          >
                            {finding.severity}
                          </span>
                        </div>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-700">{finding.description}</p>
                      {finding.evidence && (
                        <p className="mt-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-[11px] text-navy-900 break-all">
                          Evidence: {finding.evidence}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="cyber-card p-6">
              <h4 className="flex items-center gap-2 text-base font-bold text-navy-950">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Safety Recommendations
              </h4>
              <ul className="mt-4 space-y-2.5">
                {(result.recommendations || []).map((rec) => (
                  <li key={rec} className="cyber-panel flex items-start gap-2.5 p-3 text-xs leading-relaxed text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default UrlCheckerPage;
