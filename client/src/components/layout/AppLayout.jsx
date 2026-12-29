import { useEffect, useRef, useState } from 'react';
import { NavLink, Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Link2,
  MailWarning,
  BrainCircuit,
  Trophy,
  History,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import BrandLogo from '../ui/BrandLogo';
import { useAuth } from '../../context/AuthContext';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Detection Tools',
    items: [
      { to: '/url-checker', label: 'URL Checker', icon: Link2 },
      { to: '/email-checker', label: 'Email Checker', icon: MailWarning },
      { to: '/history', label: 'Analysis History', icon: History },
    ],
  },
  {
    label: 'Training & Quiz',
    items: [
      { to: '/awareness', label: 'Phishing Awareness', icon: BookOpen },
      { to: '/quiz', label: 'Awareness Quiz', icon: BrainCircuit },
      { to: '/quiz-results', label: 'Quiz Results', icon: Trophy },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/profile', label: 'Profile', icon: User },
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

const PAGE_META = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Threat monitoring & awareness overview' },
  '/url-checker': { title: 'URL Checker', subtitle: 'Offline static phishing link inspection' },
  '/email-checker': { title: 'Email Checker', subtitle: 'Detect urgency, spoofing & risky links' },
  '/history': { title: 'Analysis History', subtitle: 'Saved URL & email scan logs' },
  '/awareness': { title: 'Phishing Awareness', subtitle: 'Attack types, examples & comparisons' },
  '/quiz': { title: 'Awareness Quiz', subtitle: '18-question interactive assessment' },
  '/quiz-results': { title: 'Quiz Results', subtitle: 'Scores, breakdowns & answer reviews' },
  '/profile': { title: 'Profile', subtitle: 'Personal identity & activity summary' },
  '/settings': { title: 'Settings', subtitle: 'Password, security & session controls' },
};

const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const mainScrollRef = useRef(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTo({ top: 0, behavior: 'instant' });
    }
    setSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const meta = PAGE_META[location.pathname] || {
    title: 'PhishGuard',
    subtitle: 'Cyber Defense Suite',
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-gradient-to-b from-navy-950 via-navy-900 to-navy-950 text-white">
      {/* Sidebar Header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5">
        <Link to="/dashboard" onClick={() => setSidebarOpen(false)}>
          <BrandLogo inverted />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg border border-white/15 p-1.5 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Menu Groups */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Dashboard navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
              {group.label}
            </p>
            <div className="space-y-1">
              {group.items.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end
                  className={({ isActive }) =>
                    `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-150 ${
                      isActive
                        ? 'bg-gradient-to-r from-teal-500/30 to-teal-500/10 text-white ring-1 ring-teal-400/40'
                        : 'text-slate-300 hover:bg-white/[0.08] hover:text-white'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-teal-400" />
                      )}
                      <Icon
                        className={`h-[17px] w-[17px] shrink-0 transition-colors ${
                          isActive ? 'text-teal-300' : 'text-slate-400 group-hover:text-teal-300'
                        }`}
                      />
                      <span className="truncate">{label}</span>
                      {isActive && <ChevronRight className="ml-auto h-3.5 w-3.5 text-teal-300" />}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Status + User Card */}
      <div className="shrink-0 space-y-2.5 border-t border-white/10 bg-navy-950/60 p-3">
        <div className="flex items-center gap-2 rounded-xl border border-teal-400/25 bg-teal-500/15 px-3 py-2 text-[11px] font-medium text-teal-200">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-teal-300" />
          <span className="truncate">Static Offline Mode Active</span>
        </div>

        <Link
          to="/profile"
          className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5 transition hover:border-teal-400/40 hover:bg-white/[0.1]"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-400 to-teal-600 text-xs font-extrabold text-white">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-white">{user?.name || 'User'}</p>
            <p className="truncate text-[11px] text-slate-300">{user?.email}</p>
          </div>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-200 transition hover:border-rose-400/60 hover:bg-rose-500/30 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#f4f7fb] text-slate-900">
      {/* Persistent Royal Navy Desktop Sidebar */}
      <aside className="hidden h-screen w-64 shrink-0 shadow-xl lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy-950/50 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 max-w-[82vw] shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Right Column: Crisp White Header + Scrollable Ice-Gray Viewport */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="relative z-20 flex h-16 shrink-0 items-center justify-between border-b border-slate-200/90 bg-white px-4 shadow-sm sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-slate-300 bg-white p-2 text-navy-900 transition hover:bg-slate-50 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                <span className="hidden sm:inline">PhishGuard</span>
                <ChevronRight className="hidden h-3 w-3 text-slate-400 sm:inline" />
                <span className="truncate font-bold text-teal-700">{meta.title}</span>
              </div>
              <p className="truncate text-sm font-bold text-navy-950 sm:text-base">{meta.subtitle}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700 md:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Session Secured
            </span>
            <Link
              to="/settings"
              className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-600 transition hover:border-teal-400 hover:bg-teal-50 hover:text-teal-700"
              aria-label="Open Settings"
              title="Settings"
            >
              <Settings className="h-4 w-4" />
            </Link>
            <Link
              to="/profile"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-teal-500/40 bg-navy-900 text-[11px] font-bold text-white transition hover:bg-teal-700"
              title="Profile"
            >
              {initials}
            </Link>
          </div>
          <div className="scanline-accent pointer-events-none absolute inset-x-0 bottom-0 h-[2px] opacity-60" />
        </header>

        <main
          ref={mainScrollRef}
          className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-5 sm:px-6 sm:py-6 lg:px-8"
        >
          <div className="mx-auto w-full max-w-7xl pb-6">
            <div key={location.pathname} className="page-shell">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
