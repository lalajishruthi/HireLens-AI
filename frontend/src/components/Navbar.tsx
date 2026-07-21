import { Link, useNavigate } from 'react-router-dom';
import { Sun, Moon, FileText, LogOut, LayoutDashboard, History, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="sticky top-0 z-50 backdrop-blur-lg bg-white/70 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
            <FileText className="w-4 h-4 text-white" />
          </div>
          <span>HireLens</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {user && (
            <>
              <Link to="/upload" className="hover:text-brand-600 transition-colors">Upload</Link>
              <Link to="/history" className="hover:text-brand-600 transition-colors flex items-center gap-1">
                <History className="w-4 h-4" /> History
              </Link>
              {user.role === 'ADMIN' && (
                <Link to="/admin" className="hover:text-brand-600 transition-colors flex items-center gap-1">
                  <LayoutDashboard className="w-4 h-4" /> Admin
                </Link>
              )}
            </>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {user ? (
            <button onClick={handleLogout} className="hidden sm:flex btn-secondary !py-2">
              <LogOut className="w-4 h-4" /> Logout
            </button>
          ) : (
            <Link to="/login" className="hidden sm:flex btn-primary !py-2">Sign in</Link>
          )}

          <button className="md:hidden p-2" onClick={() => setMenuOpen((o) => !o)}>
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden px-4 pb-4 flex flex-col gap-3 animate-slide-up">
          {user ? (
            <>
              <Link to="/upload" onClick={() => setMenuOpen(false)}>Upload</Link>
              <Link to="/history" onClick={() => setMenuOpen(false)}>History</Link>
              {user.role === 'ADMIN' && <Link to="/admin" onClick={() => setMenuOpen(false)}>Admin</Link>}
              <button onClick={handleLogout} className="text-left text-red-500">Logout</button>
            </>
          ) : (
            <Link to="/login" onClick={() => setMenuOpen(false)}>Sign in</Link>
          )}
        </div>
      )}
    </header>
  );
}
