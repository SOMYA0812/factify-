import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Bookmark, BookmarkCheck, ExternalLink, FileSearch } from 'lucide-react';
import GlowButton from '../components/GlowButton';
import VerdictBadge from '../components/VerdictBadge';
import { useApp } from '../context/useApp';

export default function Results() {
  const navigate = useNavigate();
  const { lastResult, addBookmark, removeBookmark, isBookmarked } = useApp();
  const bookmarkId = useMemo(() => lastResult ? `${lastResult.analysed_at}-${lastResult.verdict}-${lastResult.confidence}` : '', [lastResult]);

  if (!lastResult) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center text-center">
        <FileSearch size={42} className="mb-4 text-zinc-700" />
        <p className="text-zinc-400">No result is open.</p>
        <GlowButton onClick={() => navigate('/verify')} radius={10} className="mt-5 rounded-[10px] px-5 py-3 text-sm font-bold">Run a check</GlowButton>
      </div>
    );
  }

  const saved = isBookmarked(bookmarkId);
  const result = lastResult;

  const toggleSaved = () => {
    if (saved) removeBookmark(bookmarkId);
    else addBookmark({ id: bookmarkId, verdict: result.verdict, confidence: result.confidence, text: result.explanation.slice(0, 160), analysed_at: result.analysed_at });
  };

  return (
    <div className="mx-auto max-w-[100rem] space-y-6">
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="script-label mb-2 text-lg text-zinc-400">Result</p>
          <h1 className="display-serif text-6xl font-bold leading-none sm:text-7xl">Verdict readout.</h1>
        </div>
        <div className="flex gap-3">
          <GlowButton onClick={toggleSaved} radius={10} className="flex items-center gap-2 rounded-[10px] px-5 py-3 text-sm font-bold">
            {saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />} {saved ? 'Saved' : 'Save'}
          </GlowButton>
          <GlowButton onClick={() => navigate('/verify')} radius={10} className="flex items-center gap-2 rounded-[10px] px-5 py-3 text-sm font-bold">
            Again <ArrowRight size={16} />
          </GlowButton>
        </div>
      </header>

      <section className="site-surface grid gap-6 p-6 lg:grid-cols-[0.32fr_1fr] lg:items-start">
        <div>
          <VerdictBadge verdict={result.verdict} size="lg" />
          <p className="mt-5 text-sm leading-6 text-zinc-500">Analysed {new Date(result.analysed_at).toLocaleString()}</p>
        </div>
        <p className="text-xl leading-9 text-zinc-200">{result.explanation}</p>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'confidence', value: `${Math.round(result.confidence)}%` },
          { label: 'credibility', value: `${result.credibility.credibility_score}%` },
          { label: 'words', value: result.word_count },
        ].map(item => (
          <div key={item.label} className="site-surface p-5">
            <p className="text-4xl font-black">{item.value}</p>
            <p className="mt-1 text-sm text-zinc-500">{item.label}</p>
          </div>
        ))}
      </section>

      <section className="site-surface p-5">
        <h2 className="mb-4 font-semibold">Sources</h2>
        {result.sources.length ? (
          <div className="space-y-2">
            {result.sources.map(source => (
              <a key={source.name} href={source.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-[10px] border border-white/10 bg-white/[0.025] p-3 hover:bg-white/[0.05]">
                <span className="text-sm text-zinc-200">{source.name}</span>
                <span className="flex items-center gap-2 text-sm text-zinc-500">{source.reliability}% <ExternalLink size={14} /></span>
              </a>
            ))}
          </div>
        ) : (
          <p className="text-sm text-zinc-500">No sources returned.</p>
        )}
      </section>
    </div>
  );
}
