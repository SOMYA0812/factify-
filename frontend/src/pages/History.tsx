import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { History as HistoryIcon, Trash2, Filter, Search, ArrowRight, Shield } from 'lucide-react';
import { useApp } from '../context/AppContext';
import VerdictBadge from '../components/VerdictBadge';
import type { Verdict } from '../types';

const FILTERS: { label: string; value: string }[] = [
  { label: 'All',            value: 'ALL'           },
  { label: 'True',           value: 'TRUE'          },
  { label: 'Partially True', value: 'PARTIALLY TRUE' },
  { label: 'False',          value: 'FALSE'         },
];

export default function History() {
  const navigate = useNavigate();
  const { history } = useApp();
  const [filter, setFilter]   = useState('ALL');
  const [search, setSearch]   = useState('');
  const [removed, setRemoved] = useState<Set<string>>(new Set());

  const visible = history.filter(h => {
    if (removed.has(h.id)) return false;
    if (filter !== 'ALL' && h.verdict !== filter) return false;
    if (search && !h.text.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleRemove = (id: string) => setRemoved(prev => new Set([...prev, id]));

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">Search History</h1>
          <p className="text-gray-400 text-sm mt-0.5">{visible.length} verifications</p>
        </div>
        <button
          onClick={() => setRemoved(new Set(history.map(h => h.id)))}
          className="flex items-center gap-2 glass px-4 py-2 rounded-xl text-red-400 hover:bg-red-500/10
                     border border-red-500/20 text-sm transition-all"
        >
          <Trash2 size={15} /> Clear All
        </button>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 flex items-center gap-2 glass rounded-xl px-4 py-2.5 border border-purple-500/20">
          <Search size={15} className="text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search history…"
            className="flex-1 bg-transparent text-white placeholder-gray-500 text-sm outline-none"
          />
        </div>
        <div className="flex items-center gap-2 glass rounded-xl px-3 py-2 border border-purple-500/20">
          <Filter size={14} className="text-purple-400" />
          {FILTERS.map(f => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all
                ${filter === f.value ? 'neon-btn text-white' : 'text-gray-400 hover:text-white'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {visible.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-3">
          <HistoryIcon size={48} className="text-gray-600" />
          <p className="text-gray-400">No history found</p>
          <button onClick={() => navigate('/verify')} className="neon-btn px-5 py-2 rounded-xl text-white text-sm flex items-center gap-2">
            Start Verifying <ArrowRight size={14} />
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {visible.map(item => (
            <div
              key={item.id}
              className="glass rounded-2xl p-4 border border-purple-500/20 hover:border-purple-400/40
                         flex items-center gap-4 group transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-purple-600/10 flex items-center justify-center shrink-0">
                <Shield size={18} className="text-purple-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-300 truncate">{item.text}</p>
                <p className="text-xs text-gray-500 mt-0.5">{new Date(item.analysed_at).toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <VerdictBadge verdict={item.verdict as Verdict} size="sm" />
                <span className="text-xs text-gray-500 hidden sm:block">{item.confidence}%</span>
                <button
                  onClick={() => handleRemove(item.id)}
                  className="p-1.5 rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-500/10
                             opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
