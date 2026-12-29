import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Building2, Briefcase, Eye, EyeOff, UserPlus, ArrowLeft, CheckCircle2 } from 'lucide-react';
import BrandLogo from '../components/ui/BrandLogo';
import ErrorAlert from '../components/ui/ErrorAlert';
import { useAuth } from '../context/AuthContext';
import { extractApiError } from '../services/api';

const RegisterPage = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    organization: '',
    jobTitle: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const passwordChecks = {
    length: form.password.length >= 8,
    upper: /[A-Z]/.test(form.password),
    lower: /[a-z]/.test(form.password),
    number: /\d/.test(form.password),
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!Object.values(passwordChecks).every(Boolean)) {
      setError('Password must be at least 8 characters and include uppercase, lowercase, and a number.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        organization: form.organization.trim(),
        jobTitle: form.jobTitle.trim(),
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(extractApiError(err, 'Registration failed. Please check your details.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#f4f7fb] px-4 py-10 grid-bg">
      <div className="mx-auto w-full max-w-lg">
        <Link
          to="/"
          className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-teal-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </Link>

        <div className="cyber-card relative overflow-hidden p-8 shadow-card-hover">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-navy-900 to-teal-500" />
          <div className="mb-6 flex flex-col items-center text-center">
            <BrandLogo />
            <h1 className="mt-5 text-2xl font-extrabold text-navy-950">Create Your Account</h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Start analyzing suspicious URLs, emails, and building cyber awareness
            </p>
          </div>

          <div className="mb-4">
            <ErrorAlert message={error} onDismiss={() => setError('')} />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="name" className="cyber-label">
                Full Name *
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="name"
                  type="text"
                  className="cyber-input pl-10"
                  placeholder="Alex Rivera"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="cyber-label">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  className="cyber-input pl-10"
                  placeholder="alex@company.com"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="organization" className="cyber-label">
                  Organization
                </label>
                <div className="relative">
                  <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="organization"
                    type="text"
                    className="cyber-input pl-10"
                    placeholder="Optional"
                    value={form.organization}
                    onChange={(e) => setForm((f) => ({ ...f, organization: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="jobTitle" className="cyber-label">
                  Role / Title
                </label>
                <div className="relative">
                  <Briefcase className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="jobTitle"
                    type="text"
                    className="cyber-input pl-10"
                    placeholder="Student / Analyst"
                    value={form.jobTitle}
                    onChange={(e) => setForm((f) => ({ ...f, jobTitle: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-password" className="cyber-label">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className="cyber-input pl-10 pr-10"
                    placeholder="Min 8 chars"
                    value={form.password}
                    onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-teal-700"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="confirm-password" className="cyber-label">
                  Confirm Password *
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className="cyber-input pl-10"
                    placeholder="Repeat password"
                    value={form.confirmPassword}
                    onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] font-medium">
              {[
                { ok: passwordChecks.length, text: '8+ characters' },
                { ok: passwordChecks.upper, text: 'Uppercase letter' },
                { ok: passwordChecks.lower, text: 'Lowercase letter' },
                { ok: passwordChecks.number, text: 'At least 1 number' },
              ].map((item) => (
                <div key={item.text} className={`flex items-center gap-1.5 ${item.ok ? 'text-emerald-700' : 'text-slate-400'}`}>
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  {item.text}
                </div>
              ))}
            </div>

            <button type="submit" disabled={submitting} className="btn-primary mt-2 w-full py-3">
              <UserPlus className="h-4 w-4" />
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-teal-700 hover:text-navy-900">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
