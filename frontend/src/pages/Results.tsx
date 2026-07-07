import { useNavigate } from 'react-router-dom';
import {
  Share2, Bookmark, BookmarkCheck, ExternalLink,
  AlertTriangle, CheckCircle, XCircle, Info,
  ArrowRight, Shield, Cpu
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import VerdictBadge from '../components/VerdictBadge';
import ConfidenceRing from '../components/ConfidenceRing';
import { nanoid } from '../utils/nanoid';

export default function Results() {
  const navigate = useNavigate();
  const { lastResult, addBookmark, removeBookmark, isBookmarked } = useApp();

  if (!lastResult) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Shield size={48} className="text-gray-600" />
        <p className="text-gray-400">No result to display. Verify something first.</p>
        <button onClick={() => navigate('/verify')} className="neon-btn px-6 py-2.5 rounded-xl text-white text-sm">
          Go to Verify
        </button>
      </div>
    );
  }

  const r  = lastResult;
  const id = nanoid();
  const bm = isBookmarked(id);

  const verdictIcon =
    r.verdict === 'TRUE'           ? <CheckCircle size={32} className="text-green-400" /> :
    r.verdict === 'PARTIALLY TRUE' ? <AlertTriangle size={32} className="text-yellow-400" /> :
                                     <XCircle size={32} className="text-red-400" />;

  const verdictGradient =
    r.verdict === 'TRUE'           ? 'from-green-900/20 to-transparent'  :
    r.verdict === 'PARTIALLY TRUE' ? 'from-yellow-900/20 to-transparent' :
                                     'from-red-900/20 to-transparent';

  const handleBookmark = () => {
    if (bm) {
      removeBookmark(id);
    } else {
      addBookmark({
        id, verdict: r.verdict, confidence: r.confidence,
        text: r.explanation.slice(0, 120),
        analysed_at: r.analysed_at,
      });
    }
  };

  const handleShare = async () => {
    const text = `Factify Verdict: ${r.verdict} (${r.confidence}% confidence)\n${r.explanation.slice(0, 200)}`;
    if (navigator.share) {
      await navigator.share({ title: 'Factify Result', text });
    } else {
      await navigator.clipboard.writeText(text);
      alert('Result copied to clipboard!');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-fade-up">
      {/* ── Main verdict card ─────────────────────────────── */}
      <div className={`glass-strong rounded-3xl p-6 border border-purple-500/20 bg-gradient-to-br ${verdictGradient}`}>
        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* Ring */}
          <div className="shrink-0">
            <ConfidenceRing value={Math.round(r.confidence)} size={130} />
          </div>

          {/* Info */}
          <div className="flex-1 text-center sm:text-left space-y-3">
            <div className="flex items-center justify-center sm:justify-start gap-3">
              {verdictIcon}
              <VerdictBadge verdict={r.verdict} size="lg" />
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">{r.explanation}</p>
            <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
              <span className="glass px-3 py-1 rounded-full text-xs text-gray-400 border border-purple-500/20">
                {r.word_count} words
              </span>
              <span className="glass px-3 py-1 rounded-full text-xs text-gray-400 border border-purple-500/20">
                Composite: {r.composite_score}%
              </span>
              <span className="glass px-3 py-1 rounded-full text-xs text-gray-400 border border-purple-500/20">
                {new Date(r.analysed_at).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 mt-5 pt-5 border-t border-purple-500/20">
          <button
            onClick={handleShare}
            className="flex-1 flex items-center justify-center gap-2 glass rounded-xl py-2.5 text-sm
                       text-gray-300 hover:text-white hover:bg-purple-500/10 transition-all border border-purple-500/20"
          >
            <Share2 size={16} /> Share
          </button>
          <button
            onClick={handleBookmark}
            className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium transition-all
              ${bm ? 'bg-purple-600/30 text-purple-300 border border-purple-400/50' : 'glass border border-purple-500/20 text-gray-300 hover:text-white hover:bg-purple-500/10'}`}
          >
            {bm ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
            {bm ? 'Saved' : 'Bookmark'}
          </button>
          <button
            onClick={() => navigate('/verify')}
            className="flex-1 flex items-center justify-center gap-2 neon-btn rounded-xl py-2.5 text-sm text-white font-medium"
          >
            Verify Again <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* ── Credibility breakdown ────────────────────────── */}
      <div className="glass rounded-2xl p-5 border border-purple-500/20">
        <div className="flex items-center gap-2 mb-4">
          <Info size={16} className="text-purple-400" />
          <h2 className="text-white font-bold">Credibility Analysis</h2>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Credibility Score',     val: `${r.credibility.credibility_score}%`,     color: 'text-green-400'  },
            { label: 'Misinfo Signals',        val: r.credibility.misinformation_signals,      color: 'text-red-400'    },
            { label: 'Credibility Markers',   val: r.credibility.credibility_signals,          color: 'text-purple-400' },
          ].map(({ label, val, color }) => (
            <div key={label} className="glass rounded-xl p-4 border border-purple-500/10 text-center">
              <p className={`text-2xl font-black ${color}`}>{val}</p>
              <p className="text-xs text-gray-500 mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Score bar */}
        <div className="mt-4">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Credibility Score</span>
            <span>{r.credibility.credibility_score}%</span>
          </div>
          <div className="w-full bg-purple-900/30 rounded-full h-2">
            <div
              className="h-2 rounded-full bg-gradient-to-r from-purple-600 to-violet-400 transition-all duration-1000"
              style={{ width: `${r.credibility.credibility_score}%` }}
            />
          </div>
        </div>
      </div>

      {/* ── Sources ──────────────────────────────────────── */}
      <div className="glass rounded-2xl p-5 border border-purple-500/20">
        <div className="flex items-center gap-2 mb-4">
          <ExternalLink size={16} className="text-purple-400" />
          <h2 className="text-white font-bold">Sources Referenced</h2>
        </div>
        <div className="space-y-2">
          {r.sources.map(src => (
            <a
              key={src.name}
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 glass rounded-xl border border-purple-500/10
                         hover:border-purple-400/40 transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-600/20 flex items-center justify-center">
                  <ExternalLink size={14} className="text-purple-400" />
                </div>
                <span className="text-sm text-gray-300 group-hover:text-white transition-colors">{src.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-green-400 font-medium">{src.reliability}% reliable</span>
                <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* ── Model pipeline ───────────────────────────────── */}
      <div className="glass rounded-2xl p-5 border border-purple-500/20">
        <div className="flex items-center gap-2 mb-3">
          <Cpu size={16} className="text-purple-400" />
          <h2 className="text-white font-bold text-sm">Model Pipeline Used</h2>
        </div>
        <p className="text-xs text-purple-300/70">{r.model_pipeline}</p>
        <div className="mt-3 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs text-gray-400">TensorFlow LSTM · Raw Score: {r.raw_model_score}</span>
        </div>
      </div>
    </div>
  );
}
