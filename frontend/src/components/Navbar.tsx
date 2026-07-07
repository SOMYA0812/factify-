import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, Zap, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Navbar() {
  const { toggleSidebar } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const titles: Record<string, string> = {
    '/home':      'Home',
    '/verify':    'Verify Content',
    '/results':   'Analysis Results',
    '/dashboard': 'Dashboard',
    '/history':   'History',
    '/bookmarks': 'Bookmarks',
    '/profile':   'Profile',
  };
  const title = titles[location.pathname] ?? 'Factify';
  const showBack = ['/results'].includes(location.pathname);

  return (
    <header className="sticky top-0 z-30 glass-strong border-b border-purple-500/20 px-4 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        {/* Left */}
        <div className="flex items-center gap-3">
          <button
            id="hamburger-btn"
            onClick={toggleSidebar}
            className="p-2 rounded-xl glass hover:bg-purple-500/20 text-gray-300 hover:text-white transition-all"
          >
            <Menu size={20} />
          </button>
          {showBack && (
            <button
              onClick={() => navigate(-1)}
              className="p-2 rounded-xl glass hover:bg-purple-500/20 text-gray-300 hover:text-white transition-all"
            >
              <ArrowLeft size={20} />
            </button>
          )}
          <span className="text-lg font-semibold text-white">{title}</span>
        </div>

        {/* Logo */}
        <button
          onClick={() => navigate('/home')}
          className="flex items-center gap-2 group"
        >
          <div className="w-8 h-8 rounded-lg neon-btn flex items-center justify-center group-hover:scale-110 transition-transform">
            <Zap size={15} className="text-white" />
          </div>
          <span className="text-base font-bold neon-text hidden sm:block">Factify</span>
        </button>

        {/* Right: pill status */}
        <div className="flex items-center gap-2 px-3 py-1.5 glass rounded-full">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs text-gray-300 hidden sm:block">AI Online</span>
        </div>
      </div>
    </header>
  );
}
