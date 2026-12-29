import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ArrowRight, LayoutDashboard } from 'lucide-react';
import BrandLogo from '../ui/BrandLogo';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="shrink-0">
          <BrandLogo />
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          <Link to="/" className="text-sm font-semibold text-navy-900 transition hover:text-teal-600">
            Home
          </Link>
          <Link to="/awareness" className="text-sm font-medium text-slate-600 transition hover:text-teal-700">
            Awareness
          </Link>
          <Link to="/url-checker" className="text-sm font-medium text-slate-600 transition hover:text-teal-700">
            URL Checker
          </Link>
          <Link to="/email-checker" className="text-sm font-medium text-slate-600 transition hover:text-teal-700">
            Email Checker
          </Link>
          <Link to="/quiz" className="text-sm font-medium text-slate-600 transition hover:text-teal-700">
            Quiz
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <Link to="/dashboard" className="btn-primary py-2 px-4">
              <LayoutDashboard className="h-4 w-4" />
              Open Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn-secondary py-2 px-4">
                Login
              </Link>
              <Link to="/register" className="btn-primary py-2 px-4">
                Register
                <ArrowRight className="h-4 w-4" />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white p-2 text-navy-900 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1.5">
            {[
              { to: '/', label: 'Home' },
              { to: '/awareness', label: 'Phishing Awareness' },
              { to: '/url-checker', label: 'URL Checker' },
              { to: '/email-checker', label: 'Email Checker' },
              { to: '/quiz', label: 'Awareness Quiz' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-800"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-slate-200 pt-3">
              {isAuthenticated ? (
                <Link to="/dashboard" onClick={() => setOpen(false)} className="btn-primary w-full">
                  Open Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" onClick={() => setOpen(false)} className="btn-secondary w-full">
                    Login
                  </Link>
                  <Link to="/register" onClick={() => setOpen(false)} className="btn-primary w-full">
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
