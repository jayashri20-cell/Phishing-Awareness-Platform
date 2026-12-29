import { useState } from 'react';
import {
  MailWarning,
  Search,
  ShieldAlert,
  ShieldCheck,
  Link2,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  FileWarning,
} from 'lucide-react';
import RiskBadge, { SEVERITY_STYLES } from '../components/ui/RiskBadge';
import ErrorAlert from '../components/ui/ErrorAlert';
import { emailAPI, extractApiError } from '../services/api';

const SAMPLE_EMAILS = [
  {
    label: 'Phishing Alert Sample',
    sender: '"PayPal Security" <security-alert88@gmail.com>',
    subject: 'URGENT: YOUR ACCOUNT HAS BEEN SUSPENDED!!!',
    content: `Dear Valued Customer,

We detected unauthorized login attempts on your PayPal account. Act now within 24 hours or your account will be permanently suspended.

Click here to verify your account and confirm your password:
http://paypal.com.account-verify.xyz/signin?redirect=https://evil-login.top

Failure to respond immediately will result in account termination.

Regards,
Account Protection Team`,
  },
  {
    label: 'Fake Invoice Sample',
    sender: '"Billing Department" <invoices@billing-desk.top>',
    subject: 'Overdue Invoice Attached — Payment Failed',
    content: `Dear Customer,

Your recent payment failed and there is an overdue invoice attached. Please open the attached file Invoice_9921.docm and enable macros to confirm your billing issue and update your credit card details.

Or pay using gift cards within 12 hours to avoid legal action and penalty fees.`,
  },
  {
    label: 'Legitimate Email Sample',
    sender: 'Alex Rivera <alex@company.com>',
    subject: 'Notes from Tuesday product sync',
    content: `Hi Priya,

Thanks for sharing the slides after our sync meeting today. I have updated the sprint board with our agreed milestones for next week. Let me know if you want to review the timeline together on Thursday afternoon.

Best,
Alex`,
  },
];

const CATEGORY_LABELS = {
  urgency: 'Urgency',
  credentials: 'Fake Login',
  threats: 'Threats',
  financial: 'Financial',
  genericGreeting: 'Generic Greeting',
  attachments: 'Attachments',
  suspiciousLinks: 'Suspicious Links',
};

const EmailCheckerPage = () => {
  const [form, setForm] = useState({ sender: '', subject: '', content: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError('');

    if (form.content.trim().length < 10) {
      setError('Please paste at least 10 characters of email content to analyze.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await emailAPI.analyze({
        sender: form.sender.trim(),
        subject: form.subject.trim(),
        content: form.content.trim(),
      });
      setResult(data.analysis);
    } catch (err) {
      setError(extractApiError(err, 'Failed to analyze email content.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="section-eyebrow">
              <MailWarning className="h-3 w-3" />
              Message Inspection Engine
            </span>
            <h2 className="mt-2.5 text-2xl font-extrabold text-navy-950">Email Pattern Checker</h2>
            <p className="mt-1 text-xs text-slate-600">
              Paste suspicious email text to detect urgent threats, fake login requests, spoofed senders,
              risky attachment prompts, and embedded phishing URLs.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <Sparkles className="h-3 w-3 text-teal-600" />
              Samples:
            </span>
            {SAMPLE_EMAILS.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => {
                  setForm({ sender: sample.sender, subject: sample.subject, content: sample.content });
                  setError('');
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-teal-400 hover:bg-teal-50 hover:text-teal-800"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleAnalyze} className="mt-5 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="sender" className="cyber-label">
                Sender (Optional)
              </label>
              <input
                id="sender"
                type="text"
                className="cyber-input font-mono text-xs"
                placeholder='"Support Team" <alerts@domain.xyz>'
                value={form.sender}
                onChange={(e) => setForm((f) => ({ ...f, sender: e.target.value }))}
              />
            </div>
            <div>
              <label htmlFor="subject" className="cyber-label">
                Subject Line (Optional)
              </label>
              <input
                id="subject"
                type="text"
                className="cyber-input text-sm"
                placeholder="URGENT: Action required on your account"
                value={form.subject}
                onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
              />
            </div>
          </div>

          <div>
            <label htmlFor="email-content" className="cyber-label">
              Email Body Content *
            </label>
            <textarea
              id="email-content"
              rows={7}
              className="cyber-input resize-y leading-relaxed"
              placeholder="Paste the full text of the suspicious email here..."
              value={form.content}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
            />
          </div>

          <ErrorAlert message={error} onDismiss={() => setError('')} />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              {form.content.length} / 15,000 characters • Rendered safely as plain text
            </span>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setForm({ sender: '', subject: '', content: '' });
                  setResult(null);
                  setError('');
                }}
                className="btn-secondary py-2"
              >
                Clear
              </button>
              <button type="submit" disabled={loading} className="btn-primary px-6">
                <Search className="h-4 w-4" />
                {loading ? 'Analyzing Email...' : 'Analyze Email'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {result && (
        <div className="space-y-5">
          <div className="cyber-card p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex items-center gap-2.5">
                  <RiskBadge level={result.riskLevel} />
                  <span className="font-mono text-xs font-bold text-navy-900">
                    Risk Score: {result.riskScore}/100
                  </span>
                </div>
                <h3 className="mt-2 text-xl font-bold text-navy-950">{result.verdict}</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Subject: <span className="font-medium text-slate-800">{result.subject}</span>
                </p>
              </div>
              <div className="text-xs text-slate-600">
                Extracted Links: <strong className="text-navy-950">{result.detectedUrls?.length || 0}</strong> •
                Suspicious Phrases: <strong className="text-navy-950">{result.detectedPhrases?.length || 0}</strong>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
              {Object.entries(CATEGORY_LABELS).map(([key, label]) => {
                const count = result.categoryCounts?.[key] || 0;
                return (
                  <div
                    key={key}
                    className={`rounded-xl border px-3 py-2.5 text-center ${
                      count > 0
                        ? 'border-rose-200 bg-rose-50 text-rose-800'
                        : 'border-slate-200 bg-slate-50 text-slate-500'
                    }`}
                  >
                    <p className={`text-lg font-extrabold ${count > 0 ? 'text-rose-700' : 'text-navy-900'}`}>
                      {count}
                    </p>
                    <p className="text-[10px] font-bold uppercase tracking-wide">{label}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="cyber-card p-6">
              <h4 className="flex items-center gap-2 text-base font-bold text-navy-950">
                <FileWarning className="h-4 w-4 text-amber-600" />
                Suspicious Phrases Found ({result.detectedPhrases?.length || 0})
              </h4>
              {!result.detectedPhrases?.length ? (
                <p className="mt-4 text-xs font-medium text-emerald-700">
                  No urgent requests, fake login phrases, or threat language matched.
                </p>
              ) : (
                <div className="mt-4 max-h-96 space-y-2.5 overflow-y-auto pr-1">
                  {result.detectedPhrases.map((item, idx) => (
                    <div key={`${item.phrase}-${idx}`} className="cyber-panel p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-xs font-bold text-amber-900">
                          &quot;{item.phrase}&quot;
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${
                            SEVERITY_STYLES[item.severity] || SEVERITY_STYLES.low
                          }`}
                        >
                          {CATEGORY_LABELS[item.category] || item.category}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-slate-700">{item.explanation}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="cyber-card p-6">
              <h4 className="flex items-center gap-2 text-base font-bold text-navy-950">
                <Link2 className="h-4 w-4 text-teal-600" />
                Embedded URLs Analyzed ({result.detectedUrls?.length || 0})
              </h4>
              {!result.detectedUrls?.length ? (
                <p className="mt-4 text-xs text-slate-500">
                  No web links were detected inside this email body.
                </p>
              ) : (
                <div className="mt-4 max-h-96 space-y-3 overflow-y-auto pr-1">
                  {result.detectedUrls.map((link, idx) => (
                    <div key={`${link.url}-${idx}`} className="cyber-panel p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-mono text-xs font-bold text-navy-950">
                          {link.domain || 'Unknown host'}
                        </span>
                        <RiskBadge level={link.riskLevel} showIcon={false} />
                      </div>
                      <p className="mt-1.5 font-mono text-[11px] text-rose-700 break-all">{link.url}</p>
                      {link.reasons?.length > 0 && (
                        <ul className="mt-2 space-y-1">
                          {link.reasons.map((r) => (
                            <li key={r} className="flex items-center gap-1.5 text-[11px] text-slate-700">
                              <AlertTriangle className="h-3 w-3 shrink-0 text-amber-600" />
                              {r}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <div className="cyber-card p-6 lg:col-span-2">
              <h4 className="flex items-center gap-2 text-base font-bold text-navy-950">
                <ShieldAlert className="h-4 w-4 text-rose-600" />
                Detailed Analysis Findings
              </h4>
              <div className="mt-4 space-y-2.5">
                {result.findings?.length ? (
                  result.findings.map((f, idx) => (
                    <div key={`${f.code}-${idx}`} className="cyber-panel p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-navy-950">{f.title}</span>
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${SEVERITY_STYLES[f.severity]}`}>
                          {f.severity}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-700">{f.description}</p>
                      {f.evidence && (
                        <p className="mt-1.5 rounded border border-slate-200 bg-white px-2.5 py-1 font-mono text-[11px] text-navy-900 break-all">
                          {f.evidence}
                        </p>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-xs font-medium text-emerald-700">
                    No significant phishing indicators detected in this message.
                  </p>
                )}
              </div>
            </div>

            <div className="cyber-card p-6">
              <h4 className="flex items-center gap-2 text-base font-bold text-navy-950">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Recommended Actions
              </h4>
              <ul className="mt-4 space-y-2.5">
                {(result.recommendations || []).map((rec) => (
                  <li key={rec} className="cyber-panel flex items-start gap-2 p-3 text-xs leading-relaxed text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                    {rec}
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

export default EmailCheckerPage;
