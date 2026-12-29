import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Lightbulb,
  ArrowRight,
  MailWarning,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import {
  PHISHING_TYPES,
  PHISHING_EXAMPLES,
  EMAIL_COMPARISONS,
  PREVENTION_TIPS,
} from '../data/awarenessContent';
import RiskBadge from '../components/ui/RiskBadge';

const AwarenessPage = () => {
  const [selectedExample, setSelectedExample] = useState(PHISHING_EXAMPLES[0].id);
  const [activeTab, setActiveTab] = useState('overview');

  const example = PHISHING_EXAMPLES.find((e) => e.id === selectedExample) || PHISHING_EXAMPLES[0];

  const tabs = [
    { id: 'overview', label: 'How Phishing Works' },
    { id: 'examples', label: 'Annotated Examples' },
    { id: 'compare', label: 'Legitimate vs. Suspicious' },
    { id: 'tips', label: 'Prevention Tips' },
  ];

  return (
    <>
      <div className="page-header">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="section-eyebrow">
              <BookOpen className="h-3 w-3" />
              Interactive Security Training
            </span>
            <h2 className="mt-2.5 text-2xl font-extrabold text-navy-950">
              Understand Phishing Before It Strikes
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              Phishing is a social engineering attack where adversaries impersonate trusted organizations via email,
              SMS, websites, or phone calls to steal passwords, financial data, or install malware.
            </p>
          </div>
          <Link to="/quiz" className="btn-primary shrink-0">
            Test Your Knowledge
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-200 pt-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={activeTab === tab.id ? 'cyber-tab-active' : 'cyber-tab-idle'}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {PHISHING_TYPES.map((item) => (
            <div key={item.id} className="cyber-card-hover flex flex-col p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
                  {item.tag}
                </span>
                <ShieldAlert className="h-4 w-4 text-amber-600" />
              </div>
              <h3 className="mt-3 text-lg font-bold text-navy-950">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
              <div className="mt-4 border-t border-slate-200 pt-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Key Red Flags</p>
                <ul className="mt-2 space-y-1.5">
                  {item.redFlags.map((flag) => (
                    <li key={flag} className="flex items-start gap-2 text-xs text-slate-700">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                      {flag}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'examples' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-4">
            {PHISHING_EXAMPLES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedExample(item.id)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  item.id === selectedExample
                    ? 'border-navy-900 bg-navy-900 text-white shadow-card'
                    : 'border-slate-200 bg-white text-navy-950 hover:border-teal-400 hover:bg-teal-50/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-semibold ${
                      item.id === selectedExample ? 'text-teal-300' : 'text-teal-700'
                    }`}
                  >
                    {item.category}
                  </span>
                  <RiskBadge level={item.riskLevel} showIcon={false} />
                </div>
                <p className="mt-2 text-sm font-bold">{item.title}</p>
              </button>
            ))}

            <div className="cyber-card p-4">
              <p className="text-xs text-slate-600">Want to analyze your own suspicious message?</p>
              <Link to="/email-checker" className="btn-secondary mt-3 w-full py-2 text-xs">
                <MailWarning className="h-4 w-4" />
                Open Email Pattern Checker
              </Link>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-8">
            <div className="cyber-card overflow-hidden">
              <div className="border-b border-slate-200 bg-slate-50 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-navy-950">{example.title}</h3>
                  <RiskBadge level={example.riskLevel} />
                </div>
                <div className="mt-3 space-y-1.5 text-xs">
                  <p className="text-slate-600">
                    <span className="font-bold text-navy-900">From:</span>{' '}
                    <span className="font-mono text-rose-700">{example.sender}</span>
                  </p>
                  <p className="text-slate-600">
                    <span className="font-bold text-navy-900">Subject:</span>{' '}
                    <span className="font-semibold text-amber-800">{example.subject}</span>
                  </p>
                </div>
              </div>
              <div className="space-y-3 p-5 text-sm leading-relaxed text-slate-700">
                {example.body.map((para, idx) => (
                  <p
                    key={idx}
                    className={
                      para.includes('http://') || para.includes('https://')
                        ? 'rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 font-mono text-xs text-rose-800 break-all'
                        : ''
                    }
                  >
                    {para}
                  </p>
                ))}
              </div>
            </div>

            <div className="cyber-card p-5">
              <h4 className="flex items-center gap-2 text-sm font-bold text-navy-950">
                <ShieldAlert className="h-4 w-4 text-rose-600" />
                Why This Email Is Dangerous
              </h4>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {example.annotations.map((ann) => (
                  <div key={ann.label} className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5">
                    <p className="text-xs font-bold text-rose-800">{ann.label}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">{ann.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'compare' && (
        <div className="space-y-5">
          {EMAIL_COMPARISONS.map((pair) => (
            <div key={pair.scenario} className="cyber-card overflow-hidden p-5 sm:p-6">
              <h3 className="text-lg font-bold text-navy-950">{pair.scenario}</h3>
              <div className="mt-5 grid gap-5 lg:grid-cols-2">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                    <ShieldCheck className="h-5 w-5 text-emerald-600" />
                    Legitimate Email
                  </div>
                  <div className="mt-3 space-y-1 text-xs text-slate-700">
                    <p>
                      <strong className="text-navy-950">From:</strong>{' '}
                      <span className="font-mono text-emerald-800">{pair.legitimate.sender}</span>
                    </p>
                    <p>
                      <strong className="text-navy-950">Subject:</strong> {pair.legitimate.subject}
                    </p>
                  </div>
                  <div className="mt-3 rounded-xl border border-emerald-200 bg-white p-3.5 text-xs leading-relaxed text-slate-700">
                    <p className="font-semibold text-navy-950">{pair.legitimate.greeting}</p>
                    <p className="mt-2">{pair.legitimate.body}</p>
                    <p className="mt-2 font-mono text-[11px] font-semibold text-emerald-700 break-all">
                      {pair.legitimate.link}
                    </p>
                  </div>
                  <ul className="mt-4 space-y-1.5">
                    {pair.legitimate.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2 text-xs text-emerald-900">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-rose-800">
                    <ShieldAlert className="h-5 w-5 text-rose-600" />
                    Suspicious / Phishing Email
                  </div>
                  <div className="mt-3 space-y-1 text-xs text-slate-700">
                    <p>
                      <strong className="text-navy-950">From:</strong>{' '}
                      <span className="font-mono text-rose-800">{pair.suspicious.sender}</span>
                    </p>
                    <p>
                      <strong className="text-navy-950">Subject:</strong>{' '}
                      <span className="font-semibold text-amber-800">{pair.suspicious.subject}</span>
                    </p>
                  </div>
                  <div className="mt-3 rounded-xl border border-rose-200 bg-white p-3.5 text-xs leading-relaxed text-slate-700">
                    <p className="font-semibold text-navy-950">{pair.suspicious.greeting}</p>
                    <p className="mt-2">{pair.suspicious.body}</p>
                    <p className="mt-2 font-mono text-[11px] font-semibold text-rose-700 break-all">
                      {pair.suspicious.link}
                    </p>
                  </div>
                  <ul className="mt-4 space-y-1.5">
                    {pair.suspicious.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2 text-xs text-rose-900">
                        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'tips' && (
        <div className="grid gap-4 md:grid-cols-2">
          {PREVENTION_TIPS.map((tip, index) => (
            <div key={tip.title} className="cyber-card-hover flex gap-4 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 font-mono text-sm font-bold text-teal-300">
                {String(index + 1).padStart(2, '0')}
              </div>
              <div>
                <h3 className="flex items-center gap-2 text-sm font-bold text-navy-950">
                  <Lightbulb className="h-4 w-4 text-amber-600" />
                  {tip.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{tip.detail}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
};

export default AwarenessPage;
