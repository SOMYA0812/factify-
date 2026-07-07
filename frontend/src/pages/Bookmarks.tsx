import { useNavigate } from 'react-router-dom';
import { ArrowRight, Bookmark, BookmarkX } from 'lucide-react';
import AnimatedList from '../components/AnimatedList';
import GlowButton from '../components/GlowButton';
import VerdictBadge from '../components/VerdictBadge';
import { useApp } from '../context/useApp';

export default function Bookmarks() {
  const navigate = useNavigate();
  const { bookmarks, removeBookmark } = useApp();

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="script-label mb-2 text-lg text-zinc-400">Saved</p>
          <h1 className="display-serif text-6xl font-bold leading-none sm:text-7xl">Saved results.</h1>
        </div>
        <GlowButton onClick={() => navigate('/verify')} radius={10} className="flex items-center gap-2 rounded-[10px] px-5 py-3 text-sm font-bold">
          New check <ArrowRight size={16} />
        </GlowButton>
      </header>

      {bookmarks.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {bookmarks.map(item => (
            <article key={item.id} className="site-surface p-5">
              <div className="mb-4 flex items-start justify-between gap-3">
                <Bookmark size={18} />
                <button onClick={() => removeBookmark(item.id)} className="text-zinc-600 hover:text-white">
                  <BookmarkX size={16} />
                </button>
              </div>
              <p className="line-clamp-4 text-sm leading-6 text-zinc-300">{item.text}</p>
              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                <VerdictBadge verdict={item.verdict} size="sm" />
                <span className="text-xs text-zinc-600">{new Date(item.analysed_at).toLocaleDateString()}</span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="site-surface p-5">
          <AnimatedList items={['Saved results will appear here.', 'Use Save on a result readout to pin it.']} showGradients={false} displayScrollbar={false} />
        </div>
      )}
    </div>
  );
}
