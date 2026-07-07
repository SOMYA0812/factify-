import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home, Shield, BarChart3, History, Bookmark, User,
  X, Zap, LogOut
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const links = [
  { to: '/home',      icon: Home,     label: 'Home'       },
  { to: '/verify',    icon: Shield,   label: 'Verify'     },
  { to: '/dashboard', icon: BarChart3,label: 'Dashboard'  },
  { to: '/history',   icon: History,  label: 'History'    },
  { to: '/bookmarks', icon: Bookmark, label: 'Bookmarks'  },
  { to: '/profile',   icon: User,     label: 'Profile'    },
];

export default function Sidebar() {
  const { sidebarOpen, setSidebarOpen } = useApp();
  const navigate = useNavigate();

  return (
    <>
      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Drawer */}
      <aside
        className={`fixed top-0 left-0 h-full w-72 z-50 glass-strong flex flex-col
          transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-purple-500/20">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl neon-btn flex items-center justify-center">
              <Zap size={18} className="text-white" />
            </div>
            <span className="text-xl font-bold neon-text tracking-wide">Factify</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-2 rounded-lg hover:bg-purple-500/10 text-gray-400 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                 ${isActive
                   ? 'bg-purple-600/30 text-purple-300 neon-border'
                   : 'text-gray-400 hover:text-white hover:bg-purple-500/10'
                 }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-purple-500/20">
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl glass mb-2">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-violet-700 flex items-center justify-center text-white font-bold text-sm">
              U
            </div>
            <div>
              <p className="text-sm font-medium text-white">User</p>
              <p className="text-xs text-gray-400">Free Plan</p>
            </div>
          </div>
          <button
            onClick={() => { setSidebarOpen(false); navigate('/'); }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all text-sm"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
