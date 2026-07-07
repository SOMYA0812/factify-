import { useNavigate } from 'react-router-dom';
import { Bookmark, BookmarkX, ExternalLink, ArrowRight, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import VerdictBadge from '../components/VerdictBadge';
import type { Verdict } from '../types';

export default function Bookmarks() {
  const navigate = useNavigate();
  const { bookmarks, removeBookmark } = useApp();

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">Bookmarks</h1>
          <p className="text-gray-400 text-sm mt-0.5">{bookmarks.length} saved results</p>
        </div>
      </div>

      {bookmarks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-4">
          <div className="w-20 h-20 rounded-3xl bg-purple-600/10 flex items-center justify-center">
            <Bookmark size={36} className="text-gray-600" />
          </div>
          <p className="text-gray-400 font-medium">No bookmarks yet</p>
          <p className="text-gray-600 text-sm">Save important fact-check results for later</p>
          <button
            onClick={() => navigate('/verify')}
            className="neon-btn px-5 py-2.5 rounded-xl text-white text-sm flex items-center gap-2"
          >
            Verify Something <ArrowRight size={14} />
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {bookmarks.map(bm => (
            <div
              key={bm.id}
              className="glass rounded-2xl p-5 border border-purple-500/20 hover:border-purple-400/40
                         transition-all group space-y-3"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-600/15 flex items-center justify-center shrink-0">
                  <Star size={16} className="text-purple-400" />
                </div>
                <div className="flex items-center gap-2">
                  <VerdictBadge verdict={bm.verdict as Verdict} size="sm" />
                  <button
                    onClick={() => removeBookmark(bm.id)}
                    className="p-1.5 rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-500/10
                               opacity-0 group-hover:opacity-100 transition-all"
                    title="Remove bookmark"
                  >
                    <BookmarkX size={15} />
                  </button>
                </div>
              </div>

              {/* Content */}
              <p className="text-sm text-gray-300 leading-relaxed line-clamp-3">{bm.text}</p>

              {/* Footer */}
              <div className="flex items-center justify-between pt-2 border-t border-purple-500/10">
                <span className="text-xs text-gray-500">{new Date(bm.analysed_at).toLocaleDateString()}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-purple-400">{bm.confidence}%</span>
                  <button
                    onClick={() => navigate('/results')}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-purple-300 hover:bg-purple-500/10 transition-all"
                  >
                    <ExternalLink size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
