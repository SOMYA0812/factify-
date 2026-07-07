import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bookmark,
  ChartNoAxesCombined,
  CircleCheck,
  CircleHelp,
  CircleX,
  Gauge,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import AnimatedList from '../components/AnimatedList';
import GlowButton from '../components/GlowButton';
import VerdictBadge from '../components/VerdictBadge';
import { useApp } from '../context/useApp';

const chartWidth = 520;
const chartHeight = 180;
const chartPad = 18;

export default function Dashboard() {
  const navigate = useNavigate();
  const { history, bookmarks } = useApp();
  const trueCount = history.filter(item => item.verdict === 'TRUE').length;
  const partialCount = history.filter(item => item.verdict === 'PARTIALLY TRUE').length;
  const falseCount = history.filter(item => item.verdict === 'FALSE').length;
  const averageConfidence = history.length ? Math.round(history.reduce((sum, item) => sum + item.confidence, 0) / history.length) : 0;

  const verdictMix = useMemo(() => [
    { label: 'True', value: trueCount, color: '#a7f3d0', icon: CircleCheck },
    { label: 'Partial', value: partialCount, color: '#e5dcc8', icon: CircleHelp },
    { label: 'False', value: falseCount, color: '#f4b8be', icon: CircleX },
  ], [falseCount, partialCount, trueCount]);

  const dominant = history.length ? verdictMix.reduce((best, item) => (item.value > best.value ? item : best), verdictMix[0]) : null;
  const latest = history[0]?.analysed_at
    ? new Date(history[0].analysed_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    : 'No checks';

  const trendValues = (history.length ? history.slice(0, 12).reverse().map(item => item.confidence) : [0, 0, 0, 0, 0]).map(value => Math.max(0, Math.min(100, value)));
  const trendPoints = trendValues.map((value, index) => {
    const x = chartPad + (index / Math.max(trendValues.length - 1, 1)) * (chartWidth - chartPad * 2);
    const y = chartHeight - chartPad - (value / 100) * (chartHeight - chartPad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  const areaPoints = `${chartPad},${chartHeight - chartPad} ${trendPoints} ${chartWidth - chartPad},${chartHeight - chartPad}`;

  return (
    <div className="space-y-7">
      <header className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="script-label mb-2 text-lg text-zinc-400">Insights</p>
          <h1 className="display-serif text-6xl font-bold leading-none sm:text-7xl">Signal room.</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-400">
            A cleaner read on what this session has checked, how verdicts are landing, and where confidence is moving.
          </p>
        </div>
        <GlowButton onClick={() => navigate('/verify')} radius={10} className="flex items-center gap-2 rounded-[10px] px-5 py-3 text-sm font-bold">
          New check <ArrowRight size={16} />
        </GlowButton>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: ChartNoAxesCombined, label: 'checks', value: history.length, tone: 'text-[#d8e6ff]' },
          { icon: Gauge, label: 'avg confidence', value: `${averageConfidence}%`, tone: 'text-[#c9f7e2]' },
          { icon: Sparkles, label: 'dominant', value: dominant?.label || 'none', tone: 'text-[#f1e6c8]' },
          { icon: Bookmark, label: 'saved', value: bookmarks.length, tone: 'text-[#f7cdd2]' },
        ].map(({ icon: Icon, label, value, tone }) => (
          <div key={label} className="site-surface p-5">
            <Icon size={18} className={`mb-4 ${tone}`} />
            <p className="text-4xl font-black leading-none">{value}</p>
            <p className="mt-2 text-sm text-zinc-500">{label}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.18fr_0.82fr]">
        <div className="site-surface p-5">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">Confidence trend</h2>
              <p className="mt-1 text-sm text-zinc-500">Latest run: {latest}</p>
            </div>
            <TrendingUp size={18} className="text-[#d8e6ff]" />
          </div>

          <div className="rounded-[10px] border border-white/10 bg-black/20 p-3">
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="h-[210px] w-full overflow-visible" role="img" aria-label="Confidence trend graph">
              {[25, 50, 75].map(line => {
                const y = chartHeight - chartPad - (line / 100) * (chartHeight - chartPad * 2);
                return <line key={line} x1={chartPad} x2={chartWidth - chartPad} y1={y} y2={y} stroke="rgba(255,255,255,.08)" />;
              })}
              <polygon points={areaPoints} fill="rgba(216,230,255,.10)" opacity={history.length ? 1 : 0.35} />
              <polyline points={trendPoints} fill="none" stroke="#d8e6ff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" opacity={history.length ? 1 : 0.38} />
              {trendValues.map((value, index) => {
                const x = chartPad + (index / Math.max(trendValues.length - 1, 1)) * (chartWidth - chartPad * 2);
                const y = chartHeight - chartPad - (value / 100) * (chartHeight - chartPad * 2);
                return <circle key={`${value}-${index}`} cx={x} cy={y} r="5" fill="#08070b" stroke="#f6f5f2" strokeWidth="2" opacity={history.length ? 1 : 0.28} />;
              })}
            </svg>
          </div>
        </div>

        <div className="site-surface p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">Verdict mix</h2>
              <p className="mt-1 text-sm text-zinc-500">{history.length || 0} checks in this session</p>
            </div>
            <Activity size={18} className="text-zinc-300" />
          </div>
          <div className="space-y-4">
            {verdictMix.map(({ label, value, color, icon: Icon }) => {
              const percentage = history.length ? Math.round((value / history.length) * 100) : 0;
              return (
                <div key={label}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 font-semibold">
                      <Icon size={15} style={{ color }} /> {label}
                    </span>
                    <span className="text-zinc-500">{value} / {percentage}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/[0.07]">
                    <div className="h-full rounded-full" style={{ width: `${Math.max(percentage, history.length ? 4 : 0)}%`, background: color }} />
                  </div>
                </div>
              );
            })}
          </div>
          <button onClick={() => navigate('/history')} className="mt-6 text-sm font-semibold text-zinc-300 transition-colors hover:text-white">
            Open full log
          </button>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_0.55fr]">
        <div className="site-surface p-5">
          <h2 className="mb-4 text-lg font-bold">Recent signals</h2>
          {history.length ? (
            <div className="space-y-2">
              {history.slice(0, 8).map(item => (
                <div key={item.id} className="grid gap-3 rounded-[10px] border border-white/10 bg-white/[0.025] p-3 sm:grid-cols-[1fr_auto_auto] sm:items-center">
                  <p className="truncate text-sm text-zinc-300">{item.text}</p>
                  <span className="text-xs font-semibold text-zinc-500">{item.confidence}% confidence</span>
                  <VerdictBadge verdict={item.verdict} size="sm" />
                </div>
              ))}
            </div>
          ) : (
            <AnimatedList
              items={['No checks in this session yet.', 'Run a claim, URL, or upload to populate the charts.', 'Saved results stay separate from the local log.']}
              showGradients={false}
              displayScrollbar={false}
            />
          )}
        </div>

        <div className="site-surface p-5">
          <Bookmark size={18} className="mb-4 text-[#f7cdd2]" />
          <p className="text-4xl font-black leading-none">{bookmarks.length}</p>
          <p className="mt-2 text-sm text-zinc-500">saved receipts</p>
          <p className="mt-5 text-sm leading-6 text-zinc-400">Bookmarked results stay pinned for comparison after the session log changes.</p>
          <button onClick={() => navigate('/bookmarks')} className="mt-6 text-sm font-semibold text-zinc-300 transition-colors hover:text-white">
            Open saved
          </button>
        </div>
      </section>
    </div>
  );
}
