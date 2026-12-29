import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  KeyRound,
  Lock,
  ShieldCheck,
  LogOut,
  CheckCircle2,
  SlidersHorizontal,
  User,
  Eye,
  EyeOff,
} from 'lucide-react';
import ErrorAlert from '../components/ui/ErrorAlert';
import { useAuth } from '../context/AuthContext';
import { extractApiError } from '../services/api';

const PREFS_KEY = 'phishguard_prefs';

const readPrefs = () => {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Fallback to defaults
  }
  return {
    autoSaveScans: true,
    showSafetyTips: true,
    strictWarningMode: true,
  };
};

const SettingsPage = () => {
  const { user, changePassword, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('security');
  const [showPw, setShowPw] = useState(false);
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [pwMsg, setPwMsg] = useState({ type: '', text: '' });
  const [savingPw, setSavingPw] = useState(false);

  const [prefs, setPrefs] = useState(readPrefs);
  const [prefsSaved, setPrefsSaved] = useState('');

  const checks = {
    length: pwForm.newPassword.length >= 8,
    upper: /[A-Z]/.test(pwForm.newPassword),
    lower: /[a-z]/.test(pwForm.newPassword),
    number: /\d/.test(pwForm.newPassword),
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwMsg({ type: '', text: '' });

    if (!pwForm.currentPassword || !pwForm.newPassword) {
      setPwMsg({ type: 'error', text: 'Please enter both your current and new password.' });
      return;
    }
    if (!Object.values(checks).every(Boolean)) {
      setPwMsg({
        type: 'error',
        text: 'New password must be 8+ characters with uppercase, lowercase, and a number.',
      });
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmNewPassword) {
      setPwMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setSavingPw(true);
    try {
      await changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      setPwMsg({
        type: 'success',
        text: 'Password updated securely. All older JWT sessions have been invalidated.',
      });
    } catch (err) {
      setPwMsg({ type: 'error', text: extractApiError(err, 'Failed to change password.') });
    } finally {
      setSavingPw(false);
    }
  };

  const togglePref = (key) => {
    const updated = { ...prefs, [key]: !prefs[key] };
    setPrefs(updated);
    localStorage.setItem(PREFS_KEY, JSON.stringify(updated));
    setPrefsSaved('Preference saved locally in this browser.');
    setTimeout(() => setPrefsSaved(''), 2500);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <>
      <div className="page-header">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="section-eyebrow">
              <ShieldCheck className="h-3 w-3" />
              Account Security &amp; Preferences
            </span>
            <h2 className="mt-2.5 text-2xl font-extrabold text-navy-950">Settings</h2>
            <p className="mt-1 text-sm text-slate-600">
              Manage your password, inspect active session protections, and configure browser preferences.
            </p>
          </div>
          <Link to="/profile" className="btn-secondary shrink-0 py-2">
            <User className="h-4 w-4" />
            Edit Profile
          </Link>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={() => setActiveTab('security')}
            className={activeTab === 'security' ? 'cyber-tab-active' : 'cyber-tab-idle'}
          >
            <KeyRound className="h-3.5 w-3.5" />
            Password &amp; Security
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('preferences')}
            className={activeTab === 'preferences' ? 'cyber-tab-active' : 'cyber-tab-idle'}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Preferences
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('session')}
            className={activeTab === 'session' ? 'cyber-tab-active' : 'cyber-tab-idle'}
          >
            <LogOut className="h-3.5 w-3.5" />
            Session &amp; Logout
          </button>
        </div>
      </div>

      {activeTab === 'security' && (
        <div className="grid gap-5 lg:grid-cols-5">
          <div className="cyber-card p-6 lg:col-span-3">
            <h3 className="flex items-center gap-2 text-base font-bold text-navy-950">
              <KeyRound className="h-4 w-4 text-teal-600" />
              Change Password
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Updating your password rotates your JWT token and signs out older sessions.
            </p>

            <form onSubmit={handlePasswordChange} className="mt-5 space-y-4">
              <ErrorAlert
                message={pwMsg.text}
                variant={pwMsg.type === 'success' ? 'success' : 'error'}
                onDismiss={() => setPwMsg({ type: '', text: '' })}
              />

              <div>
                <label htmlFor="s-curr-pw" className="cyber-label">
                  Current Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="s-curr-pw"
                    type={showPw ? 'text' : 'password'}
                    className="cyber-input pl-10 pr-10"
                    placeholder="Enter current password"
                    value={pwForm.currentPassword}
                    onChange={(e) => setPwForm((f) => ({ ...f, currentPassword: e.target.value }))}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-teal-700"
                    aria-label="Toggle password visibility"
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="s-new-pw" className="cyber-label">
                    New Password
                  </label>
                  <input
                    id="s-new-pw"
                    type={showPw ? 'text' : 'password'}
                    className="cyber-input"
                    placeholder="8+ chars, strong mix"
                    value={pwForm.newPassword}
                    onChange={(e) => setPwForm((f) => ({ ...f, newPassword: e.target.value }))}
                  />
                </div>
                <div>
                  <label htmlFor="s-confirm-pw" className="cyber-label">
                    Confirm New Password
                  </label>
                  <input
                    id="s-confirm-pw"
                    type={showPw ? 'text' : 'password'}
                    className="cyber-input"
                    placeholder="Repeat new password"
                    value={pwForm.confirmNewPassword}
                    onChange={(e) => setPwForm((f) => ({ ...f, confirmNewPassword: e.target.value }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs font-medium">
                {[
                  { ok: checks.length, text: '8+ characters' },
                  { ok: checks.upper, text: 'Uppercase letter' },
                  { ok: checks.lower, text: 'Lowercase letter' },
                  { ok: checks.number, text: 'At least 1 number' },
                ].map((c) => (
                  <div key={c.text} className={`flex items-center gap-1.5 ${c.ok ? 'text-emerald-700' : 'text-slate-400'}`}>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {c.text}
                  </div>
                ))}
              </div>

              <button type="submit" disabled={savingPw} className="btn-primary">
                <Lock className="h-4 w-4" />
                {savingPw ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>
          </div>

          <div className="cyber-card space-y-3.5 p-6 lg:col-span-2">
            <h3 className="text-base font-bold text-navy-950">Active Protections</h3>
            {[
              { title: 'bcrypt Password Hashing', desc: 'Passwords hashed with salt cost factor 12 and excluded from API queries.' },
              { title: 'JWT Session Signing', desc: 'HS256 signed tokens with strict issuer verification and password-change invalidation.' },
              { title: 'Static Offline Analyzer', desc: 'Submitted URLs are never visited, resolved, or executed by the backend.' },
              { title: 'Per-User Data Isolation', desc: 'Every MongoDB read/delete query enforces your authenticated user ID.' },
            ].map((item) => (
              <div key={item.title} className="cyber-panel flex items-start gap-3 p-3.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-xs font-bold text-navy-950">{item.title}</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'preferences' && (
        <div className="cyber-card p-6">
          <h3 className="text-base font-bold text-navy-950">Browser Display Preferences</h3>
          <p className="mt-1 text-xs text-slate-600">
            Stored locally in this browser for your workspace experience.
          </p>

          <div className="mt-4">
            <ErrorAlert message={prefsSaved} variant="success" onDismiss={() => setPrefsSaved('')} />
          </div>

          <div className="mt-5 space-y-3">
            {[
              {
                key: 'showSafetyTips',
                title: 'Show Safety Recommendations',
                desc: 'Display actionable mitigation tips alongside every URL and email analysis result.',
              },
              {
                key: 'strictWarningMode',
                title: 'Highlight High-Risk Indicators',
                desc: 'Emphasize high and critical severity findings prominently in detection reports.',
              },
              {
                key: 'autoSaveScans',
                title: 'Save Scans to History',
                desc: 'Backend automatically persists authenticated analyses to MongoDB Atlas for auditing.',
              },
            ].map((item) => (
              <div key={item.key} className="cyber-panel flex items-center justify-between gap-4 p-4">
                <div>
                  <p className="text-sm font-bold text-navy-950">{item.title}</p>
                  <p className="mt-0.5 text-xs text-slate-600">{item.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => togglePref(item.key)}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                    prefs[item.key] ? 'bg-teal-600' : 'bg-slate-300'
                  }`}
                  aria-pressed={prefs[item.key]}
                  aria-label={`Toggle ${item.title}`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      prefs[item.key] ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'session' && (
        <div className="cyber-card p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-bold text-navy-950">Current Authenticated Session</h3>
              <p className="mt-1 text-xs text-slate-600">
                Signed in as <span className="font-mono font-bold text-teal-700">{user?.email}</span> • Role:{' '}
                <span className="font-bold text-navy-950">{user?.role || 'user'}</span>
              </p>
              <p className="mt-2 text-xs text-slate-500">
                Signing out clears your stored JWT token from this device immediately.
              </p>
            </div>
            <button type="button" onClick={handleLogout} className="btn-danger shrink-0 px-6 py-2.5">
              <LogOut className="h-4 w-4" />
              Sign Out Now
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default SettingsPage;
