import { Link, useLocation } from 'react-router-dom';
import { Sprout, History, LayoutDashboard, Menu, X } from 'lucide-react';
import { useState } from 'react';

const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';

export function Navbar() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/diagnose', label: 'Check My Crop', icon: Sprout },
    { to: '/history', label: 'History', icon: History },
  ];

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 font-bold text-green-700 text-xl hover:text-green-800 transition-colors"
            aria-label="CropGuard AI Home"
          >
            <Sprout className="w-7 h-7" aria-hidden="true" />
            <span>CropGuard AI</span>
          </Link>

          {/* Demo badge */}
          {DEMO_MODE && (
            <span className="hidden sm:flex items-center gap-1 px-2.5 py-1 bg-amber-100 text-amber-800 text-xs font-semibold rounded-full">
              🧪 Demo Mode
            </span>
          )}

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${location.pathname === to
                  ? 'bg-green-100 text-green-800'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                aria-current={location.pathname === to ? 'page' : undefined}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                {label}
              </Link>
            ))}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-3 border-t border-gray-100 animate-fade-in">
            {DEMO_MODE && (
              <div className="px-3 mb-2">
                <span className="flex items-center gap-1 px-2.5 py-1 bg-amber-100 text-amber-800 text-xs font-semibold rounded-full w-fit">
                  🧪 Demo Mode
                </span>
              </div>
            )}
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg text-base font-medium transition-colors ${location.pathname === to
                  ? 'bg-green-100 text-green-800'
                  : 'text-gray-700 hover:bg-gray-50'
                  }`}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={location.pathname === to ? 'page' : undefined}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                {label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
