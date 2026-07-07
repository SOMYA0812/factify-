import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Bookmark, FileSearch, History, Mic, MicOff, Search, UploadCloud } from 'lucide-react';
import AnimatedList from '../components/AnimatedList';
import GlowButton from '../components/GlowButton';
import { useApp } from '../context/useApp';

export default function Home() {
  const navigate = useNavigate();
  const { history, bookmarks } = useApp();
  const [query, setQuery] = useState('');
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const startCheck = () => {
    if (query.trim()) navigate('/verify', { state: { text: query } });
    else navigate('/verify');
  };

  const toggleVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const recognition = new SR();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.onresult = event => setQuery(event.results[0][0].transcript);
    recognition.onend = () => setListening(false);
    recognition.start();
    recognitionRef.current = recognition;
    setListening(true);
  };

  const recent = history.length ? history.slice(0, 6).map(item => `${item.verdict} / ${item.text}`) : ['Start with a claim, article link, PDF, or screenshot.'];

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <section>
        <p className="script-label mb-3 text-lg text-zinc-400">Fact check</p>
        <h1 className="display-serif text-6xl font-bold leading-none sm:text-7xl">What should we verify?</h1>
        <p className="mt-5 max-w-2xl text-zinc-300">Paste a claim, article, or paragraph. Factify will guide the review and return a clear verdict.</p>

        <div className="mt-8 site-surface p-3">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex min-w-0 flex-1 items-center gap-3 rounded-[10px] border border-white/10 bg-black/30 px-4 py-3">
              <Search size={18} className="text-zinc-500" />
              <input
                value={query}
                onChange={event => setQuery(event.target.value)}
                onKeyDown={event => event.key === 'Enter' && startCheck()}
                placeholder="Paste a claim, URL, or paragraph"
                className="min-w-0 flex-1 bg-transparent text-sm text-[#f6f5f2] outline-none placeholder:text-zinc-600"
              />
              <button onClick={toggleVoice} className="text-zinc-500 hover:text-white">
                {listening ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
            </div>
            <GlowButton onClick={startCheck} radius={10} className="flex items-center justify-center gap-2 rounded-[10px] px-5 py-3 text-sm font-bold">
              Check <ArrowRight size={16} />
            </GlowButton>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            { icon: FileSearch, label: 'Text', to: '/verify?tab=text' },
            { icon: UploadCloud, label: 'Upload', to: '/verify?tab=file' },
            { icon: History, label: 'History', to: '/history' },
          ].map(({ icon: Icon, label, to }) => (
            <button key={label} onClick={() => navigate(to)} className="rounded-[10px] border border-white/10 bg-white/[0.025] p-4 text-left transition-colors hover:bg-white/[0.055]">
              <Icon size={18} className="mb-3 text-zinc-200" />
              <span className="text-sm font-semibold">{label}</span>
            </button>
          ))}
        </div>
      </section>

      <aside className="space-y-4">
        <div className="site-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <p className="font-semibold">Recent checks</p>
            <span className="text-sm text-zinc-500">{history.length}</span>
          </div>
          <AnimatedList items={recent} displayScrollbar={history.length > 4} showGradients={history.length > 4} onItemSelect={() => navigate('/history')} />
        </div>
        <div className="site-surface flex items-center justify-between p-5">
          <div className="flex items-center gap-3">
            <Bookmark size={18} />
            <span className="font-semibold">Saved results</span>
          </div>
          <button onClick={() => navigate('/bookmarks')} className="text-sm text-zinc-400 hover:text-white">{bookmarks.length} saved</button>
        </div>
      </aside>
    </div>
  );
}
