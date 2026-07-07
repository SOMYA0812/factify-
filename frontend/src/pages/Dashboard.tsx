import { useNavigate } from 'react-router-dom';
import {
  BarChart3, TrendingUp, Activity, CheckCircle,
  XCircle, AlertTriangle, Shield, ArrowRight, Cpu
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { useApp } from '../context/AppContext';
import VerdictBadge from '../components/VerdictBadge';

const AREA_DATA = [
  { day: 'Mon', verifications: 12, accurate: 11 },
  { day: 'Tue', verifications: 19, accurate: 17 },
  { day: 'Wed', verifications: 8,  accurate: 7  },
  { day: 'Thu', verifications: 24, accurate: 22 },
  { day: 'Fri', verifications: 31, accurate: 29 },
  { day: 'Sat', verifications: 15, accurate: 14 },
  { day: 'Sun', verifications: 27, accurate: 25 },
];

const BAR_DATA = [
  { category: 'Politics', count: 45 },
  { category: 'Health',   count: 32 },
  { category: 'Science',  count: 28 },
  { category: 'Tech',     count: 19 },
  { category: 'Finance',  count: 14 },
];

const PIE_DATA = [
  { name: 'TRUE',           value: 58, color: '#4ade80' },
  { name: 'PARTIALLY TRUE', value: 27, color: '#facc15' },
  { name: 'FALSE',          value: 15, color: '#f87171' },
];

const TOOLTIP_STYLE = {
  backgroundColor: 'rgba(20,10,40,0.9)',
  border: '1px solid rgba(168,85,247,0.3)',
  borderRadius: 12,
  color: '#e2d9f3',
  fontSize: 12,
};

const TRENDING_NOW = [
  { topic: 'Vaccine misinformation', delta: '+18%' },
  { topic: 'Climate denial claims',  delta: '+12%' },
  { topic: 'AI deepfake videos',     delta: '+31%' },
  { topic: 'Election fraud claims',  delta: '+8%'  },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { history } = useApp();

  const totals = history.reduce(
    (acc, h) => {
      acc.total++;
      if (h.verdict === 'TRUE')           acc.real++;
      else if (h.verdict === 'FALSE')     acc.fake++;
      else                                acc.partial++;
      return acc;
    },
    { total: 0, real: 0, fake: 0, partial: 0 }
  );

  const accuracy = totals.total > 0
    ? Math.round(((totals.real + totals.partial * 0.5) / totals.total) * 100)
    : 97;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* ── Stats row ───────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Shield,        label: 'Total Verified',  val: totals.total || 1240,   color: 'text-purple-400',  bg: 'bg-purple-500/10' },
          { icon: CheckCircle,   label: 'True News',       val: totals.real  || 720,    color: 'text-green-400',   bg: 'bg-green-500/10'  },
          { icon: XCircle,       label: 'Fake News',       val: totals.fake  || 186,    color: 'text-red-400',     bg: 'bg-red-500/10'    },
          { icon: Activity,      label: 'AI Accuracy',     val: `${accuracy}%`,         color: 'text-violet-400',  bg: 'bg-violet-500/10' },
        ].map(({ icon: Icon, label, val, color, bg }) => (
          <div key={label} className="glass rounded-2xl p-5 border border-purple-500/20 hover:border-purple-400/40 transition-all">
            <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-3`}>
              <Icon size={20} className={color} />
            </div>
            <p className={`text-2xl font-black ${color}`}>{val.toLocaleString()}</p>
            <p className="text-xs text-gray-400 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* ── Charts row ──────────────────────────────────── */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Area chart */}
        <div className="lg:col-span-2 glass rounded-2xl p-5 border border-purple-500/20">
          <div className="flex items-center gap-2 mb-4">
            <Activity size={16} className="text-purple-400" />
            <h2 className="text-white font-bold text-sm">Weekly Verification Activity</h2>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={AREA_DATA}>
              <defs>
                <linearGradient id="verGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#a855f7" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0}   />
                </linearGradient>
                <linearGradient id="accGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#4ade80" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#4ade80" stopOpacity={0}   />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(168,85,247,0.1)" />
              <XAxis dataKey="day" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Area type="monotone" dataKey="verifications" stroke="#a855f7" fill="url(#verGrad)" strokeWidth={2} />
              <Area type="monotone" dataKey="accurate"      stroke="#4ade80" fill="url(#accGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="glass rounded-2xl p-5 border border-purple-500/20">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 size={16} className="text-purple-400" />
            <h2 className="text-white font-bold text-sm">Verdict Distribution</h2>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={PIE_DATA} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                {PIE_DATA.map((entry, i) => (
                  <Cell key={i} fill={entry.color} opacity={0.85}
                    style={{ filter: `drop-shadow(0 0 6px ${entry.color}60)` }} />
                ))}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {PIE_DATA.map(({ name, value, color }) => (
              <div key={name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                  <span className="text-gray-400">{name}</span>
                </div>
                <span style={{ color }} className="font-bold">{value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Bar + Trending ──────────────────────────────── */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Bar chart */}
        <div className="glass rounded-2xl p-5 border border-purple-500/20">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 size={16} className="text-purple-400" />
            <h2 className="text-white font-bold text-sm">Top Categories Verified</h2>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={BAR_DATA} barSize={20}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(168,85,247,0.1)" />
              <XAxis dataKey="category" tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Bar dataKey="count" fill="#a855f7" radius={[6, 6, 0, 0]}
                style={{ filter: 'drop-shadow(0 0 6px rgba(168,85,247,0.5))' }} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Trending topics */}
        <div className="glass rounded-2xl p-5 border border-purple-500/20">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={16} className="text-purple-400" />
            <h2 className="text-white font-bold text-sm">Trending Misinfo Topics</h2>
          </div>
          <div className="space-y-3">
            {TRENDING_NOW.map(({ topic, delta }) => (
              <div key={topic} className="flex items-center justify-between p-3 glass rounded-xl border border-purple-500/10
                                          hover:border-purple-400/30 transition-all group cursor-pointer"
                onClick={() => navigate('/verify', { state: { text: topic } })}>
                <span className="text-sm text-gray-300 group-hover:text-white transition-colors">{topic}</span>
                <span className="text-xs text-red-400 font-bold">{delta}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Recent activity ─────────────────────────────── */}
      <div className="glass rounded-2xl p-5 border border-purple-500/20">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Cpu size={16} className="text-purple-400" />
            <h2 className="text-white font-bold text-sm">Recent Activity</h2>
          </div>
          <button onClick={() => navigate('/history')} className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1">
            View All <ArrowRight size={12} />
          </button>
        </div>
        {history.length === 0 ? (
          <div className="text-center py-8">
            <AlertTriangle size={32} className="text-gray-600 mx-auto mb-2" />
            <p className="text-gray-500 text-sm">No activity yet. Start verifying content!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {history.slice(0, 5).map(item => (
              <div key={item.id} className="flex items-center justify-between p-3 glass rounded-xl border border-purple-500/10">
                <p className="text-sm text-gray-300 truncate flex-1 mr-3">{item.text}</p>
                <VerdictBadge verdict={item.verdict} size="sm" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
