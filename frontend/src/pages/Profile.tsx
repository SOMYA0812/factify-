import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Bookmark, Clock3, Database, LayoutDashboard, Moon, Save, Settings2, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { useApp } from '../context/useApp';

type Setter = (value: boolean) => void;

function ToggleRow({
  icon: Icon,
  label,
  detail,
  value,
  onChange,
}: {
  icon: typeof Moon;
  label: string;
  detail: string;
  value: boolean;
  onChange: Setter;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[10px] border border-white/10 bg-white/[0.025] p-4">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[8px] border border-white/10 bg-white/[0.035] text-zinc-300">
          <Icon size={17} />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-bold">{label}</p>
          <p className="mt-0.5 text-xs leading-5 text-zinc-500">{detail}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => onChange(!value)}
        className={`h-7 w-12 shrink-0 rounded-full border p-0.5 transition-colors ${
          value ? 'border-[#d8e6ff]/40 bg-[#d8e6ff]/18' : 'border-white/10 bg-black/24'
        }`}
        aria-pressed={value}
      >
        <span className={`block h-5 w-5 rounded-full bg-white transition-transform ${value ? 'translate-x-5' : 'translate-x-0'}`} />
      </button>
    </div>
  );
}

export default function Profile() {
  const navigate = useNavigate();
  const { history, bookmarks } = useApp();
  const [quiet, setQuiet] = useState(true);
  const [autoSave, setAutoSave] = useState(false);
  const [alerts, setAlerts] = useState(false);
  const [density, setDensity] = useState<'Comfort' | 'Compact'>('Comfort');
  const [reviewMode, setReviewMode] = useState<'Balanced' | 'Strict'>('Balanced');
  const lastRun = history[0]?.analysed_at ? new Date(history[0].analysed_at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'No checks yet';

  return (
    <div className="mx-auto max-w-[100rem] space-y-6">
      <header className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr] xl:items-start">
        <div>
          <p className="script-label mb-2 text-lg text-zinc-400">Settings</p>
          <h1 className="display-serif text-6xl font-bold leading-none sm:text-7xl">Preferences.</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-400">Tune how the workspace behaves while keeping the interface quiet and readable.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { icon: Clock3, label: 'latest', value: lastRun },
            { icon: LayoutDashboard, label: 'density', value: density },
            { icon: ShieldCheck, label: 'review', value: reviewMode },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="rounded-[10px] border border-white/10 bg-white/[0.035] p-4">
              <Icon size={16} className="mb-3 text-[#d8e6ff]" />
              <p className="truncate text-sm font-bold">{value}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.16em] text-zinc-500">{label}</p>
            </div>
          ))}
        </div>
      </header>

      <section className="grid gap-4 xl:grid-cols-[1.08fr_0.92fr]">
        <div className="site-surface p-5">
          <div className="mb-5 flex items-center gap-3">
            <Settings2 size={18} className="text-[#d8e6ff]" />
            <h2 className="text-lg font-bold">Workspace controls</h2>
          </div>
          <div className="space-y-3">
            {[
              { icon: Moon, label: 'Quiet mode', detail: 'Keeps motion and visual emphasis restrained.', value: quiet, onChange: setQuiet },
              { icon: Save, label: 'Auto-save results', detail: 'Pins completed checks into saved receipts.', value: autoSave, onChange: setAutoSave },
              { icon: Bell, label: 'Completion alert', detail: 'Shows a light notification when a check returns.', value: alerts, onChange: setAlerts },
            ].map(item => <ToggleRow key={item.label} {...item} />)}
          </div>
        </div>

        <div className="site-surface p-5">
          <div className="mb-5 flex items-center gap-3">
            <SlidersHorizontal size={18} className="text-[#c9f7e2]" />
            <h2 className="text-lg font-bold">Review behavior</h2>
          </div>

          <div className="space-y-5">
            <div>
              <p className="mb-2 text-sm font-bold text-zinc-300">Evidence mode</p>
              <div className="grid grid-cols-2 gap-2 rounded-[10px] border border-white/10 bg-black/20 p-1">
                {(['Balanced', 'Strict'] as const).map(option => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setReviewMode(option)}
                    className={`rounded-[8px] px-3 py-2 text-sm font-bold transition-colors ${reviewMode === option ? 'bg-white text-[#0b0a0d]' : 'text-zinc-500 hover:text-white'}`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-bold text-zinc-300">Layout density</p>
              <div className="grid grid-cols-2 gap-2 rounded-[10px] border border-white/10 bg-black/20 p-1">
                {(['Comfort', 'Compact'] as const).map(option => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setDensity(option)}
                    className={`rounded-[8px] px-3 py-2 text-sm font-bold transition-colors ${density === option ? 'bg-[#d8e6ff] text-[#0b0a0d]' : 'text-zinc-500 hover:text-white'}`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[0.92fr_1.08fr]">
        <div className="site-surface p-5">
          <div className="mb-5 flex items-center gap-3">
            <Database size={18} className="text-[#f1e6c8]" />
            <h2 className="text-lg font-bold">Session data</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { label: 'checks', value: history.length },
              { label: 'saved', value: bookmarks.length },
            ].map(item => (
              <div key={item.label} className="rounded-[10px] border border-white/10 bg-white/[0.025] p-4">
                <p className="text-4xl font-black leading-none">{item.value}</p>
                <p className="mt-2 text-sm text-zinc-500">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="site-surface p-5">
          <div className="mb-5 flex items-center gap-3">
            <Bookmark size={18} className="text-[#f7cdd2]" />
            <h2 className="text-lg font-bold">Shortcuts</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <button onClick={() => navigate('/history')} className="rounded-[10px] border border-white/10 bg-white/[0.025] p-4 text-left transition-colors hover:border-white/20 hover:bg-white/[0.05]">
              <p className="text-sm font-bold">Open logs</p>
              <p className="mt-1 text-xs leading-5 text-zinc-500">Review every check from this session.</p>
            </button>
            <button onClick={() => navigate('/bookmarks')} className="rounded-[10px] border border-white/10 bg-white/[0.025] p-4 text-left transition-colors hover:border-white/20 hover:bg-white/[0.05]">
              <p className="text-sm font-bold">Open saved</p>
              <p className="mt-1 text-xs leading-5 text-zinc-500">Compare receipts you pinned earlier.</p>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
