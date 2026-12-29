import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Link2,
  MailWarning,
  BrainCircuit,
  History,
  BookOpen,
  Trophy,
  ArrowRight,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  FileSearch,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import BrandLogo from '../components/ui/BrandLogo';

const MODULES = [
  {
    to: '/url-checker',
    icon: Link2,
    title: 'URL Checker',
    description:
      'Safely inspect suspicious links offline for raw IPs, shorteners, punycode homographs, brand lookalikes, and redirect tricks.',
  },
  {
    to: '/email-checker',
    icon: MailWarning,
    title: 'Email Checker',
    description:
      'Detect urgency pressure, fake login requests, spoofed sender addresses, risky attachments, and embedded phishing URLs.',
  },
  {
    to: '/awareness',
    icon: BookOpen,
    title: 'Phishing Awareness',
    description:
      'Learn real-world phishing tactics through annotated examples, side-by-side comparisons, and prevention tips.',
  },
  {
    to: '/quiz',
    icon: BrainCircuit,
    title: 'Awareness Quiz',
    description:
      'Test your instincts with 18 scenario-based cybersecurity questions and instant explanatory feedback.',
  },
  {
    to: '/quiz-results',
    icon: Trophy,
    title: 'Quiz Results',
    description:
      'Review score breakdowns, category accuracy bars, rank achievements, and full answer reviews on a dedicated page.',
  },
  {
    to: '/history',
    icon: History,
    title: 'Analysis History',
    description:
      'Search, filter, inspect, and manage your saved URL and email security scans stored securely per user.',
  },
];

const HomePage = () => (
  <div className="min-h-screen bg-[#f4f7fb] text-slate-900">
    <Navbar />

    {/* Hero Section */}
    <section className="relative overflow-hidden border-b border-slate-200 bg-white grid-bg">
      <div className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-teal-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-0 h-80 w-80 rounded-full bg-blue-100/60 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:grid lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8 lg:py-24">
        <div className="lg:col-span-7">
          <span className="section-eyebrow">
            <Sparkles className="h-3.5 w-3.5" />
            Real-World MERN Cybersecurity Platform
          </span>

          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-navy-950 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
            Detect Phishing Threats{' '}
            <span className="bg-gradient-to-r from-navy-800 via-teal-700 to-teal-500 bg-clip-text text-transparent">
              Before You Click
            </span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600">
            PhishGuard combines <strong className="text-navy-900">offline static URL &amp; email inspection</strong>,
            structured awareness training, and an 18-question cybersecurity quiz — organized into dedicated,
            easy-to-navigate pages.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <Link to="/register" className="btn-primary px-6 py-3 text-sm">
              Create Free Account
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/login" className="btn-secondary px-6 py-3 text-sm">
              Sign In
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-teal-600" />
              Zero URL execution (static only)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-teal-600" />
              JWT &amp; bcrypt hardened
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-teal-600" />
              MongoDB Atlas persistence
            </span>
          </div>
        </div>

        {/* Live Scan Preview Card */}
        <div className="mt-10 lg:col-span-5 lg:mt-0">
          <div className="cyber-card relative overflow-hidden p-6 shadow-card-hover border-slate-200">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-navy-900 to-teal-500" />
            <div className="flex items-center justify-between border-b border-slate-200 pb-3.5">
              <div className="flex items-center gap-2 text-sm font-bold text-navy-950">
                <FileSearch className="h-4 w-4 text-teal-600" />
                Static Threat Preview
              </div>
              <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-rose-700">
                High Risk • 87/100
              </span>
            </div>

            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50/70 p-3 font-mono text-xs text-rose-800 break-all">
              http://login.paypal.com.verify-account.xyz/auth?reset=1
            </div>

            <div className="mt-4 space-y-2.5">
              {[
                { label: 'Brand Impersonation', badge: 'HIGH', detail: 'True domain is verify-account.xyz' },
                { label: 'Suspicious TLD (.xyz)', badge: 'MED', detail: 'Disposable extension abused in phishing' },
                { label: 'Unencrypted HTTP', badge: 'MED', detail: 'Missing TLS encryption on login URL' },
              ].map((item) => (
                <div key={item.label} className="cyber-panel flex items-start gap-3 p-3">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-navy-950">{item.label}</span>
                      <span className="rounded border border-rose-200 bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                        {item.badge}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-600">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Inspected offline — link is never visited
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* Dedicated Module Directory */}
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-teal-700">
            Dedicated Modules
          </p>
          <h2 className="mt-1.5 text-2xl font-extrabold text-navy-950 sm:text-3xl">
            Every Tool on Its Own Clean Page
          </h2>
        </div>
        <Link to="/dashboard" className="text-xs font-bold text-teal-700 hover:text-navy-900">
          Open Dashboard →
        </Link>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {MODULES.map(({ to, icon: Icon, title, description }) => (
          <Link key={to} to={to} className="cyber-card-hover group flex flex-col p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-teal-200 bg-teal-50 text-teal-700 transition group-hover:bg-navy-900 group-hover:text-white group-hover:border-navy-900">
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-navy-950 group-hover:text-teal-700">
              {title}
            </h3>
            <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-600">{description}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-teal-700">
              Open Page <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>
    </section>

    <footer className="border-t border-slate-200 bg-white py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
        <BrandLogo />
        <p className="text-center text-xs font-medium text-slate-500">
          Phishing Awareness and Detection Platform • OWASP ZAP, Burp Suite &amp; Wireshark Ready
        </p>
      </div>
    </footer>
  </div>
);

export default HomePage;
