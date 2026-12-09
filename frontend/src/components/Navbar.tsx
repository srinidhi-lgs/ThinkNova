import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link, useLocation } from 'react-router-dom';

/**
 * Navbar: Re-designed modern SaaS Startup navigation bar.
 * Contains: Logo, Dashboard, My Ideas, Profile, and Logout actions.
 */
export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const isActiveRoute = (path: string) => {
    return location.pathname === path;
  };

  // Safe initials generator
  const getInitials = () => {
    if (!user) return 'U';
    const first = user.firstName?.charAt(0) || '';
    const last = user.lastName?.charAt(0) || '';
    return (first + last).toUpperCase() || 'U';
  };

  return (
    <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur-md sticky top-0 z-50 shadow-[0_1px_3px_rgba(15,23,42,0.01)]">
      <div className="max-w-6xl mx-auto px-6 py-3.5 flex items-center justify-between">
        
        {/* Left Side: Brand Logo & Navigation */}
        <div className="flex items-center space-x-8">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2.5 hover:opacity-90 transition-opacity">
            <div className="w-9 h-9 rounded-lg bg-violet-600 flex items-center justify-center font-bold text-white shadow-md text-base tracking-tight">
              T
            </div>
            <div>
              <span className="text-sm font-semibold tracking-tight text-slate-900 block">ThinkNova</span>
              <span className="text-[10px] text-slate-500 block -mt-1 font-medium">Startup Platform</span>
            </div>
          </Link>
          
          {/* Nav links */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link
              to="/"
              className={`text-xs font-semibold tracking-wide transition-all ${isActiveRoute('/') ? 'text-violet-600 font-bold' : 'text-slate-500 hover:text-slate-950'}`}
            >
              Dashboard
            </Link>
            <Link
              to="/ideas"
              className={`text-xs font-semibold tracking-wide transition-all ${isActiveRoute('/ideas') || location.pathname.startsWith('/ideas/') ? 'text-violet-600 font-bold' : 'text-slate-500 hover:text-slate-950'}`}
            >
              My Ideas
            </Link>
            {user?.role === 'ALUMNI' && (
              <>
                <Link
                  to="/mentor/dashboard"
                  className={`text-xs font-semibold tracking-wide transition-all px-2.5 py-1 rounded-md ${isActiveRoute('/mentor/dashboard') ? 'bg-violet-50 text-violet-700 font-bold' : 'text-violet-600 hover:text-violet-800'}`}
                >
                  🎓 Mentor Dashboard
                </Link>
                <Link
                  to="/alumni/profile"
                  className={`text-xs font-semibold tracking-wide transition-all px-2.5 py-1 rounded-md ${isActiveRoute('/alumni/profile') ? 'bg-violet-50 text-violet-700 font-bold' : 'text-slate-500 hover:text-slate-950'}`}
                >
                  👤 My Profile
                </Link>
              </>
            )}
            {user?.role === 'ADMIN' && (
              <>
                <Link
                  to="/admin"
                  className={`text-xs font-semibold tracking-wide transition-all px-2.5 py-1 rounded-md ${isActiveRoute('/admin') ? 'bg-violet-100 text-violet-800 font-bold' : 'text-violet-700 hover:text-violet-900'}`}
                >
                  🏛️ College Admin
                </Link>
                <Link
                  to="/admin/verifications"
                  className={`text-xs font-semibold tracking-wide transition-all px-2.5 py-1 rounded-md ${isActiveRoute('/admin/verifications') ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-500 hover:text-slate-950'}`}
                >
                  🛡️ Verifications
                </Link>
                <Link
                  to="/admin/users"
                  className={`text-xs font-semibold tracking-wide transition-all px-2.5 py-1 rounded-md ${isActiveRoute('/admin/users') ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-500 hover:text-slate-950'}`}
                >
                  👥 Users
                </Link>
                <Link
                  to="/admin/monitoring"
                  className={`text-xs font-semibold tracking-wide transition-all px-2.5 py-1 rounded-md ${isActiveRoute('/admin/monitoring') ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-500 hover:text-slate-950'}`}
                >
                  🚀 Monitoring
                </Link>
              </>
            )}
          </nav>
        </div>

        {/* Right Side: Profile & Logout */}
        <div className="flex items-center space-x-6">
          
          {/* User profile details */}
          {user && (
            <Link to={user.role === 'ADMIN' ? '/admin' : '/alumni/profile'} className="flex items-center space-x-3 border-r border-slate-200/60 pr-5 hover:opacity-80 transition-opacity">
              {/* Initials Avatar */}
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-50 to-violet-100/80 border border-violet-200 text-violet-700 flex items-center justify-center font-bold text-xs shadow-sm">
                {getInitials()}
              </div>
              <div className="hidden sm:block text-left">
                <span className="text-xs font-semibold text-slate-900 block leading-tight">
                  {user.firstName} {user.lastName}
                </span>
                <span className="text-[9px] text-slate-400 font-bold tracking-wide uppercase block">
                  {user.role} &bull; {user.email}
                </span>
              </div>
            </Link>
          )}

          {/* Action buttons */}
          <div className="flex items-center space-x-2">
            <Link
              to={user?.role === 'ADMIN' ? '/admin' : '/alumni/profile'}
              className={`text-xs font-semibold px-2 py-1.5 transition-colors hidden sm:inline ${isActiveRoute(user?.role === 'ADMIN' ? '/admin' : '/alumni/profile') ? 'text-violet-700 font-bold' : 'text-slate-500 hover:text-slate-950'}`}
            >
              {user?.role === 'ADMIN' ? 'Admin Portal' : 'Profile'}
            </Link>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-slate-600 hover:text-slate-900 text-xs font-semibold transition-all shadow-sm active:scale-95"
            >
              Sign Out
            </button>
          </div>

        </div>

      </div>
    </header>
  );
};
export default Navbar;
