import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, Trash2 } from 'lucide-react';
import AnimatedList from '../components/AnimatedList';
import GlowButton from '../components/GlowButton';
import VerdictBadge from '../components/VerdictBadge';
import { useApp } from '../context/useApp';
import type { Verdict } from '../types';

const filters: Array<{ label: string; value: Verdict | 'ALL' }> = [
  { label: 'All', value: 'ALL' },
  { label: 'True', value: 'TRUE' },
  { label: 'Partial', value: 'PARTIALLY TRUE' },
  { label: 'False', value: 'FALSE' },
];

export default function History() {
  const navigate = useNavigate();
  const { history } = useApp();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Verdict | 'ALL'>('ALL');
  const [removed, setRemoved] = useState<Set<string>>(new Set());

  const visible = history.filter(item => !removed.has(item.id) && (filter === 'ALL' || item.verdict === filter) && item.text.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="script-label mb-2 text-lg text-zinc-400">History</p>
          <h1 className="display-serif text-6xl font-bold leading-none sm:text-7xl">Review history.</h1>
        </div>
        <GlowButton onClick={() => navigate('/verify')} radius={10} className="flex items-center gap-2 rounded-[10px] px-5 py-3 text-sm font-bold">
          New check <ArrowRight size={16} />
        </GlowButton>
      </header>

      <section className="site-surface p-4">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="flex flex-1 items-center gap-3 rounded-[10px] border border-white/10 bg-black/25 px-4 py-3">
            <Search size={16} className="text-zinc-500" />
            <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search history" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-zinc-600" />
          </div>
          <div className="flex flex-wrap gap-2">
            {filters.map(item => (
              <button key={item.value} onClick={() => setFilter(item.value)} className={`rounded-[10px] border px-4 py-3 text-sm font-semibold ${filter === item.value ? 'border-white/28 bg-white/[0.08]' : 'border-white/10 bg-white/[0.025]'}`}>
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {visible.length ? (
        <div className="space-y-2">
          {visible.map(item => (
            <div key={item.id} className="site-surface flex items-center gap-4 p-4">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-zinc-200">{item.text}</p>
                <p className="mt-1 text-xs text-zinc-600">{new Date(item.analysed_at).toLocaleString()}</p>
              </div>
              <VerdictBadge verdict={item.verdict} size="sm" />
              <button onClick={() => setRemoved(prev => new Set([...prev, item.id]))} className="text-zinc-600 hover:text-white">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="site-surface p-5">
          <AnimatedList items={['No checks match this view.', 'Run a review to create your first entry.']} showGradients={false} displayScrollbar={false} />
        </div>
      )}
    </div>
  );
}
