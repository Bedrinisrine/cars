import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItem =
    'text-sm font-medium text-white/90 hover:text-white transition-colors';

  return (
    <div className="min-h-screen flex flex-col bg-page">
      <header className="bg-charcoal sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 lg:h-[4.25rem]">
            <Logo variant="dark" />
            <nav className="flex items-center gap-5 lg:gap-8 flex-wrap">
              <Link to="/" className={`${navItem} inline-flex items-center gap-1.5`}>
                <svg
                  className="w-4 h-4 opacity-90"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                  />
                </svg>
                Home
              </Link>
              <Link to="/listings" className={navItem}>
                Browse cars
              </Link>
              <a href="/#how-it-works" className={navItem}>
                How it works
              </a>
              <Link to="/partner-application" className={navItem}>
                Help
              </Link>
              {user ? (
                <>
                  {user.role === 'SUPER_ADMIN' && (
                    <Link to="/admin" className="text-amber-400 hover:text-amber-300 text-sm font-medium">
                      Admin
                    </Link>
                  )}
                  {user.role === 'AGENCY_ADMIN' && (
                    <Link to="/agency" className="text-primary-400 hover:text-primary-300 text-sm font-medium">
                      My agency
                    </Link>
                  )}
                  {user.role === 'CUSTOMER' && (
                    <Link to="/dashboard" className={navItem}>
                      My bookings
                    </Link>
                  )}
                  <div className="flex items-center gap-3 border-l border-white/20 pl-4">
                    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-semibold text-white">
                      {(user.name || user.email || 'U')
                        .split(' ')
                        .map((p) => p[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                    <span className="text-white/90 text-sm font-medium max-w-[120px] truncate hidden sm:inline">
                      {user.name}
                    </span>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="text-white/70 hover:text-white text-xs font-medium transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="inline-flex items-center justify-center px-4 py-2 rounded-lg border border-white/80 text-white text-sm font-semibold hover:bg-white/10 transition-colors"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-primary-500 text-white text-sm font-semibold hover:bg-primary-600 transition-colors shadow-lg shadow-primary-500/25"
                  >
                    Sign up
                  </Link>
                </>
              )}
            </nav>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="bg-charcoal text-slate-300 mt-auto border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-16">
            <div className="md:col-span-5">
              <div className="mb-4">
                <Logo variant="dark" size="large" />
              </div>
              <p className="mt-4 text-slate-400 text-base max-w-sm leading-relaxed">
                Find your perfect ride. Rent a car in minutes from trusted agencies on Rcars.
              </p>
            </div>
            <div className="md:col-span-3">
              <h4 className="font-bold text-white text-sm uppercase tracking-widest mb-6 text-slate-400">
                Quick links
              </h4>
              <ul className="space-y-4">
                <li>
                  <Link to="/" className="text-slate-400 hover:text-white text-sm font-medium transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/listings" className="text-slate-400 hover:text-white text-sm font-medium transition-colors">
                    Browse cars
                  </Link>
                </li>
                <li>
                  <Link to="/partner-application" className="text-slate-400 hover:text-white text-sm font-medium transition-colors">
                    Partner with us
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="text-slate-400 hover:text-white text-sm font-medium transition-colors">
                    Sign up
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="text-slate-400 hover:text-white text-sm font-medium transition-colors">
                    Sign in
                  </Link>
                </li>
              </ul>
            </div>
            <div className="md:col-span-4">
              <h4 className="font-bold text-white text-sm uppercase tracking-widest mb-6 text-slate-400">
                Contact
              </h4>
              <ul className="space-y-4 text-sm text-slate-400">
                <li className="font-medium">support@rcars.com</li>
                <li className="font-medium">+1 (555) 123-4567</li>
              </ul>
            </div>
          </div>
          <div className="mt-20 pt-10 border-t border-white/10 text-center">
            <p className="text-slate-500 text-sm font-medium">
              © {new Date().getFullYear()} Rcars. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
