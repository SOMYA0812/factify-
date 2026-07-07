import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Upload, Mic, MicOff, TrendingUp, Clock,
  ArrowRight, Shield, FileText, Image, Globe
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import VerdictBadge from '../components/VerdictBadge';
import ScrollStack, { ScrollStackItem } from '../components/ScrollStack';
import PixelCard from '../components/PixelCard';
import LiquidEther from '../components/LiquidEther';

const TRENDING = [
  { topic: 'COVID-19 Vaccine Safety', count: 2847 },
  { topic: 'Climate Change Reports',  count: 1923 },
  { topic: '2024 Election Results',   count: 1654 },
  { topic: 'AI Job Displacement',     count: 1203 },
  { topic: 'UFO Pentagon Disclosure', count: 987  },
];

const QUICK_ACTIONS = [
  { icon: FileText, label: 'Verify Text',  desc: 'Paste news content',    to: '/verify?tab=text',  variant: 'red'     as const },
  { icon: Globe,    label: 'Verify URL',   desc: 'Enter article link',    to: '/verify?tab=url',   variant: 'crimson' as const },
  { icon: Image,    label: 'Upload Image', desc: 'Analyse screenshots',   to: '/verify?tab=file',  variant: 'red'     as const },
  { icon: Upload,   label: 'Upload PDF',   desc: 'Fact-check documents',  to: '/verify?tab=file',  variant: 'crimson' as const },
];

export default function Home() {
  const navigate  = useNavigate();
  const { history } = useApp();
  const [query, setQuery]         = useState('');
  const [listening, setListening] = useState(false);
  const recogRef = useRef<SpeechRecognition | null>(null);

  const handleSearch = () => {
    if (!query.trim()) return;
    navigate('/verify', { state: { text: query } });
  };

  const toggleVoice = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert('Speech recognition not supported in this browser.'); return; }
    if (listening) {
      recogRef.current?.stop();
      setListening(false);
    } else {
      const r = new SR();
      r.lang = 'en-US'; r.continuous = false;
      r.onresult = (e: SpeechRecognitionEvent) => setQuery(e.results[0][0].transcript);
      r.onend    = () => setListening(false);
      r.start();
      recogRef.current = r;
      setListening(true);
    }
  };

  return (
    <div className="h-full w-full -m-4 sm:-m-6 md:-m-8">
      <ScrollStack
        itemDistance={80}
        itemScale={0.04}
        itemStackDistance={25}
        stackPosition="18%"
        scaleEndPosition="8%"
        baseScale={0.88}
        rotationAmount={0}
        blurAmount={1}
      >
        {/* ── Card 1: Hero Search ───────────────────────────────── */}
        <ScrollStackItem itemClassName="!bg-[rgba(30,4,4,0.85)] !border-red-900/40">
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h1 className="text-3xl sm:text-4xl font-black text-white">
                What would you like to <span className="neon-text animate-neon-flicker">verify</span>?
              </h1>
              <p className="text-red-200/60">Paste text, a URL, or use your voice</p>
            </div>

            {/* Search bar */}
            <div className="glass-strong rounded-2xl p-2 flex items-center gap-2 max-w-3xl mx-auto border border-red-900/30">
              <Search size={20} className="text-red-400/60 ml-3 shrink-0" />
              <input
                id="home-search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                placeholder="Paste news headline, article text or a URL…"
                className="flex-1 bg-transparent text-white placeholder-red-900/60 outline-none py-3 text-sm"
              />
              <button
                onClick={toggleVoice}
                className={`p-2.5 rounded-xl transition-all ${listening ? 'bg-red-500/20 text-red-400 animate-pulse' : 'hover:bg-red-500/10 text-red-400/60 hover:text-red-300'}`}
              >
                {listening ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
              <button
                onClick={handleSearch}
                className="neon-btn px-5 py-2.5 rounded-xl text-white font-semibold text-sm flex items-center gap-2"
              >
                Verify <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </ScrollStackItem>

        {/* ── Card 2: Quick Actions with PixelCard ─────────────── */}
        <ScrollStackItem itemClassName="!bg-[rgba(25,3,3,0.9)] !border-red-800/30">
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <h2 className="text-white font-bold text-lg">Quick Actions</h2>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {QUICK_ACTIONS.map(({ icon: Icon, label, desc, to, variant }) => (
                <PixelCard
                  key={label}
                  variant={variant}
                  className="cursor-pointer h-36"
                  style={{}}
                >
                  <button
                    onClick={() => navigate(to)}
                    className="absolute inset-0 flex flex-col items-start justify-end p-4 w-full h-full text-left"
                  >
                    <div className="w-9 h-9 rounded-xl bg-red-900/40 flex items-center justify-center mb-2 border border-red-700/30">
                      <Icon size={16} className="text-red-300" />
                    </div>
                    <p className="text-white font-semibold text-sm">{label}</p>
                    <p className="text-red-300/60 text-xs mt-0.5">{desc}</p>
                  </button>
                </PixelCard>
              ))}
            </div>
          </div>
        </ScrollStackItem>

        {/* ── Card 3: Trending Topics with LiquidEther ─────────── */}
        <ScrollStackItem itemClassName="!bg-transparent !border-red-800/30 overflow-hidden !p-0">
          <div className="relative w-full h-full min-h-[320px]">
            {/* LiquidEther fluid background */}
            <div className="absolute inset-0 z-0 rounded-[32px] overflow-hidden">
              <LiquidEther
                colors={['#7f0000', '#c62828', '#ff1744', '#ff6b6b']}
                mouseForce={18}
                cursorSize={110}
                resolution={0.5}
                autoDemo={true}
                autoSpeed={0.4}
                autoIntensity={2.0}
                autoResumeDelay={2000}
              />
            </div>

            {/* Frosted overlay */}
            <div className="absolute inset-0 z-[1] rounded-[32px] bg-[rgba(10,1,1,0.55)] backdrop-blur-[2px]" />

            {/* Content */}
            <div className="relative z-[2] p-8">
              <div className="flex items-center gap-2 mb-5">
                <TrendingUp size={18} className="text-red-400" />
                <h2 className="text-white font-bold text-lg">Trending Topics</h2>
                <span className="ml-auto text-xs text-red-400/60 font-medium animate-pulse">● LIVE</span>
              </div>
              <div className="space-y-2">
                {TRENDING.map(({ topic, count }, i) => (
                  <button
                    key={topic}
                    onClick={() => navigate('/verify', { state: { text: topic } })}
                    className="w-full flex items-center justify-between p-3 rounded-xl
                               hover:bg-red-500/15 transition-colors group text-left
                               border border-transparent hover:border-red-700/30"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-black text-red-500/70 w-4">{i + 1}</span>
                      <span className="text-sm text-red-100/80 group-hover:text-white transition-colors font-medium">{topic}</span>
                    </div>
                    <span className="text-xs text-red-400/60 font-mono">{count.toLocaleString()}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </ScrollStackItem>

        {/* ── Card 4: Recent Verifications ─────────────────────── */}
        <ScrollStackItem itemClassName="!bg-[rgba(28,4,4,0.88)] !border-red-900/35">
          <div className="flex items-center gap-2 mb-5">
            <Clock size={18} className="text-red-400" />
            <h2 className="text-white font-bold text-lg">Recent Verifications</h2>
          </div>
          {history.length === 0 ? (
            <div className="text-center py-10">
              <Shield size={36} className="text-red-900/60 mx-auto mb-3" />
              <p className="text-red-200/50 text-sm">No verifications yet</p>
              <p className="text-red-900/60 text-xs mt-1">Start by verifying some content above</p>
            </div>
          ) : (
            <div className="space-y-2">
              {history.slice(0, 6).map(item => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-red-500/10 transition-colors border border-transparent hover:border-red-800/30"
                >
                  <p className="text-sm text-red-100/70 truncate flex-1 mr-3">{item.text.slice(0, 70)}…</p>
                  <VerdictBadge verdict={item.verdict} size="sm" />
                </div>
              ))}
            </div>
          )}
        </ScrollStackItem>

      </ScrollStack>
    </div>
  );
}
