import { useState } from 'react';
import {
  User, Shield, Bookmark, History, Trophy,
  Star, Zap, Bell, Moon, Globe, ChevronRight, CheckCircle
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const ACHIEVEMENTS = [
  { icon: Zap,     title: 'First Verify',    desc: 'Verified your first article',     unlocked: true  },
  { icon: Shield,  title: 'Fact Guardian',   desc: 'Verified 10 articles',             unlocked: true  },
  { icon: Trophy,  title: 'Truth Seeker',    desc: 'Verified 50 articles',             unlocked: false },
  { icon: Star,    title: 'Accuracy Pro',    desc: 'Maintained 90%+ credibility',      unlocked: false },
  { icon: Globe,   title: 'Global Checker',  desc: 'Verified content in 5 categories', unlocked: false },
];

interface ToggleProps { value: boolean; onChange: (v: boolean) => void }
function Toggle({ value, onChange }: ToggleProps) {
  return (
    <button
      onClick={() => onChange(!value)}
      className={`w-11 h-6 rounded-full transition-all duration-300 relative
        ${value ? 'bg-purple-600' : 'bg-gray-700'}`}
    >
      <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all duration-300
        ${value ? 'left-5' : 'left-0.5'}`} />
    </button>
  );
}

export default function Profile() {
  const { history, bookmarks } = useApp();
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode]           = useState(true);
  const [autoSave, setAutoSave]           = useState(false);

  const trueCount    = history.filter(h => h.verdict === 'TRUE').length;
  const falseCount   = history.filter(h => h.verdict === 'FALSE').length;
  const partialCount = history.filter(h => h.verdict === 'PARTIALLY TRUE').length;
  const accuracy     = history.length
    ? Math.round(((trueCount + partialCount * 0.5) / history.length) * 100)
    : 97;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-up">
      {/* ── Avatar card ─────────────────────────────────── */}
      <div className="glass-strong rounded-3xl p-6 border border-purple-500/20 text-center space-y-4">
        <div className="relative inline-block">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-purple-500 to-violet-700
                          flex items-center justify-center mx-auto text-white text-4xl font-black shadow-xl neon-glow">
            U
          </div>
          <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-xl neon-btn flex items-center justify-center">
            <CheckCircle size={14} className="text-white" />
          </div>
        </div>
        <div>
          <h1 className="text-2xl font-black text-white">Factify User</h1>
          <p className="text-gray-400 text-sm">user@factify.ai</p>
          <span className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full bg-purple-600/20
                           border border-purple-400/30 text-purple-300 text-xs font-medium">
            <Zap size={11} /> Free Plan
          </span>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 pt-3 border-t border-purple-500/20">
          {[
            { icon: History,  label: 'Verified',   val: history.length   },
            { icon: Bookmark, label: 'Bookmarks',  val: bookmarks.length },
            { icon: Trophy,   label: 'Accuracy',   val: `${accuracy}%`   },
          ].map(({ icon: Icon, label, val }) => (
            <div key={label} className="glass rounded-xl p-3 border border-purple-500/10">
              <Icon size={16} className="text-purple-400 mx-auto mb-1" />
              <p className="text-lg font-black text-white text-center">{val}</p>
              <p className="text-xs text-gray-500 text-center">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Verification stats ──────────────────────────── */}
      <div className="glass rounded-2xl p-5 border border-purple-500/20 space-y-3">
        <h2 className="text-white font-bold flex items-center gap-2">
          <Shield size={16} className="text-purple-400" /> Verification Stats
        </h2>
        {[
          { label: 'True',           count: trueCount,    color: '#4ade80', pct: history.length ? (trueCount / history.length) * 100 : 58    },
          { label: 'Partially True', count: partialCount, color: '#facc15', pct: history.length ? (partialCount / history.length) * 100 : 27  },
          { label: 'False',          count: falseCount,   color: '#f87171', pct: history.length ? (falseCount / history.length) * 100 : 15    },
        ].map(({ label, count, color, pct }) => (
          <div key={label}>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-400">{label}</span>
              <span style={{ color }} className="font-bold">{count} ({Math.round(pct)}%)</span>
            </div>
            <div className="w-full bg-purple-900/30 rounded-full h-2">
              <div className="h-2 rounded-full transition-all duration-1000"
                style={{ width: `${pct}%`, backgroundColor: color, boxShadow: `0 0 8px ${color}80` }} />
            </div>
          </div>
        ))}
      </div>

      {/* ── Achievements ────────────────────────────────── */}
      <div className="glass rounded-2xl p-5 border border-purple-500/20 space-y-3">
        <h2 className="text-white font-bold flex items-center gap-2">
          <Trophy size={16} className="text-purple-400" /> Achievements
        </h2>
        <div className="space-y-2">
          {ACHIEVEMENTS.map(({ icon: Icon, title, desc, unlocked }) => (
            <div key={title} className={`flex items-center gap-3 p-3 rounded-xl border transition-all
              ${unlocked ? 'glass border-purple-500/20 hover:border-purple-400/40' : 'border-gray-800/50 opacity-40'}`}>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center
                ${unlocked ? 'bg-purple-600/20' : 'bg-gray-800'}`}>
                <Icon size={18} className={unlocked ? 'text-purple-400' : 'text-gray-600'} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-white">{title}</p>
                <p className="text-xs text-gray-400">{desc}</p>
              </div>
              {unlocked && <CheckCircle size={16} className="text-green-400 shrink-0" />}
            </div>
          ))}
        </div>
      </div>

      {/* ── Settings ────────────────────────────────────── */}
      <div className="glass rounded-2xl p-5 border border-purple-500/20 space-y-1">
        <h2 className="text-white font-bold mb-3 flex items-center gap-2">
          <User size={16} className="text-purple-400" /> Settings
        </h2>
        {[
          { icon: Bell,  label: 'Notifications',    desc: 'Get alerts for trending misinfo',   value: notifications, onChange: setNotifications },
          { icon: Moon,  label: 'Dark Mode',         desc: 'Always-on dark theme',              value: darkMode,       onChange: setDarkMode       },
          { icon: Zap,   label: 'Auto-save Results', desc: 'Automatically bookmark results',    value: autoSave,       onChange: setAutoSave       },
        ].map(({ icon: Icon, label, desc, value, onChange }) => (
          <div key={label} className="flex items-center justify-between p-3 rounded-xl hover:bg-purple-500/5 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-purple-600/10 flex items-center justify-center">
                <Icon size={15} className="text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-white font-medium">{label}</p>
                <p className="text-xs text-gray-500">{desc}</p>
              </div>
            </div>
            <Toggle value={value} onChange={onChange} />
          </div>
        ))}

        {/* Plan upgrade */}
        <div className="mt-3 p-4 rounded-xl bg-gradient-to-r from-purple-900/40 to-violet-900/30 border border-purple-500/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white font-semibold text-sm">Upgrade to Pro</p>
              <p className="text-gray-400 text-xs mt-0.5">Unlimited verifications, priority AI</p>
            </div>
            <button className="neon-btn px-4 py-1.5 rounded-lg text-white text-xs font-bold flex items-center gap-1">
              Upgrade <ChevronRight size={12} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
