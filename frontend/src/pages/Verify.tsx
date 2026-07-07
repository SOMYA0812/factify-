import { useState, useCallback, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import {
  FileText, Globe, Image, Upload, Loader2,
  CheckCircle, AlertTriangle, Mic, MicOff, X
} from 'lucide-react';
import { verifyText, verifyURL, verifyFile } from '../api/client';
import { useApp } from '../context/AppContext';
import { nanoid } from '../utils/nanoid';

type Tab = 'text' | 'url' | 'file';

const TABS: { id: Tab; icon: typeof FileText; label: string }[] = [
  { id: 'text', icon: FileText, label: 'Text'  },
  { id: 'url',  icon: Globe,    label: 'URL'   },
  { id: 'file', icon: Upload,   label: 'File'  },
];

/* ── Loading animation ─────────────────────────────────────── */
function AnalysingOverlay() {
  const steps = [
    'Tokenising input…',
    'Running word embeddings…',
    'Passing through LSTM layers…',
    'Applying dense classification…',
    'Sigmoid activation…',
    'Generating verdict…',
  ];
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep(s => Math.min(s + 1, steps.length - 1)), 900);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md">
      <div className="glass-strong rounded-3xl p-10 max-w-md w-full mx-4 text-center space-y-6">
        {/* Spinner rings */}
        <div className="relative w-24 h-24 mx-auto">
          <div className="absolute inset-0 rounded-full border-2 border-purple-500/20 animate-spin-slow" />
          <div className="absolute inset-2 rounded-full border-2 border-t-purple-400 border-transparent animate-spin" style={{ animationDuration: '1s' }} />
          <div className="absolute inset-4 rounded-full border-2 border-t-violet-300 border-transparent animate-spin" style={{ animationDuration: '0.6s', animationDirection: 'reverse' }} />
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 size={24} className="text-purple-400 animate-spin" />
          </div>
        </div>
        <div>
          <h3 className="text-white font-bold text-lg mb-2">AI Analysis in Progress</h3>
          <p className="text-purple-300 text-sm animate-pulse">{steps[step]}</p>
        </div>
        {/* Progress bar */}
        <div className="w-full bg-purple-900/30 rounded-full h-1.5">
          <div
            className="h-1.5 rounded-full bg-gradient-to-r from-purple-600 to-violet-400 transition-all duration-700"
            style={{ width: `${((step + 1) / steps.length) * 100}%` }}
          />
        </div>
        <p className="text-gray-500 text-xs">Input → Tokenise → Embed → LSTM → Dense → Sigmoid → Predict</p>
      </div>
    </div>
  );
}

export default function Verify() {
  const navigate     = useNavigate();
  const location     = useLocation();
  const [params]     = useSearchParams();
  const { setLastResult, addToHistory } = useApp();

  const initTab = (params.get('tab') as Tab) || 'text';
  const [tab, setTab]       = useState<Tab>(initTab);
  const [text, setText]     = useState((location.state as any)?.text || '');
  const [url,  setUrl]      = useState('');
  const [file, setFile]     = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [listening, setListening] = useState(false);

  const onDrop = useCallback((files: File[]) => {
    if (files[0]) setFile(files[0]);
  }, []);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] },
    maxFiles: 1,
  });

  const toggleVoice = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    if (listening) { setListening(false); return; }
    const r = new SR();
    r.lang = 'en-US'; r.continuous = false;
    r.onresult = (e: SpeechRecognitionEvent) => setText(e.results[0][0].transcript);
    r.onend = () => setListening(false);
    r.start(); setListening(true);
  };

  const handleSubmit = async () => {
    setError('');
    try {
      setLoading(true);
      let result;
      if (tab === 'text') {
        if (text.trim().length < 20) { setError('Please enter at least 20 characters.'); return; }
        result = await verifyText(text.trim());
      } else if (tab === 'url') {
        if (!url.trim()) { setError('Please enter a URL.'); return; }
        result = await verifyURL(url.trim());
      } else {
        if (!file) { setError('Please upload a file.'); return; }
        result = await verifyFile(file);
      }
      setLastResult(result);
      addToHistory({
        id: nanoid(),
        text: tab === 'text' ? text.slice(0, 120) : tab === 'url' ? url : file!.name,
        verdict: result.verdict,
        confidence: result.confidence,
        analysed_at: result.analysed_at,
      });
      navigate('/results');
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Analysis failed. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {loading && <AnalysingOverlay />}
      <div className="max-w-3xl mx-auto space-y-6 animate-fade-up">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-black text-white">Verify Content</h1>
          <p className="text-gray-400 text-sm">Submit text, URL, image or PDF for AI fact-checking</p>
        </div>

        {/* Tab bar */}
        <div className="flex gap-2 glass rounded-2xl p-1.5">
          {TABS.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => { setTab(id); setError(''); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200
                ${tab === id ? 'neon-btn text-white' : 'text-gray-400 hover:text-white hover:bg-purple-500/10'}`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>

        {/* Input area */}
        <div className="glass-strong rounded-2xl p-6 border border-purple-500/20 space-y-4">
          {tab === 'text' && (
            <div className="relative">
              <textarea
                id="verify-text-input"
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="Paste your news article, headline, or claim here…"
                className="w-full bg-transparent text-white placeholder-gray-500 text-sm leading-relaxed
                           outline-none resize-none min-h-[200px] pr-10"
                rows={9}
              />
              <button
                onClick={toggleVoice}
                className={`absolute top-0 right-0 p-2 rounded-lg transition-all
                  ${listening ? 'text-red-400 animate-pulse' : 'text-gray-500 hover:text-purple-300'}`}
              >
                {listening ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
              <div className="flex justify-between items-center pt-2 border-t border-purple-500/20 mt-2">
                <span className="text-xs text-gray-500">{text.length} characters</span>
                {text && (
                  <button onClick={() => setText('')} className="text-xs text-gray-500 hover:text-red-400 flex items-center gap-1">
                    <X size={12} /> Clear
                  </button>
                )}
              </div>
            </div>
          )}

          {tab === 'url' && (
            <div className="space-y-3">
              <div className="flex items-center gap-3 glass rounded-xl px-4 py-3 border border-purple-500/20">
                <Globe size={16} className="text-purple-400 shrink-0" />
                <input
                  id="verify-url-input"
                  value={url}
                  onChange={e => setUrl(e.target.value)}
                  placeholder="https://example.com/news-article"
                  className="flex-1 bg-transparent text-white placeholder-gray-500 text-sm outline-none"
                />
                {url && <button onClick={() => setUrl('')}><X size={14} className="text-gray-500 hover:text-red-400" /></button>}
              </div>
              <p className="text-xs text-gray-500 flex items-center gap-2">
                <CheckCircle size={12} className="text-green-500" />
                We'll scrape and analyse the article text automatically
              </p>
            </div>
          )}

          {tab === 'file' && (
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200
                ${isDragActive ? 'border-purple-400 bg-purple-500/10' : 'border-purple-500/30 hover:border-purple-400/60 hover:bg-purple-500/5'}`}
            >
              <input {...getInputProps()} id="verify-file-input" />
              {file ? (
                <div className="space-y-2">
                  <CheckCircle size={36} className="text-green-400 mx-auto" />
                  <p className="text-white font-medium text-sm">{file.name}</p>
                  <p className="text-gray-400 text-xs">{(file.size / 1024).toFixed(1)} KB · {file.type}</p>
                  <button onClick={e => { e.stopPropagation(); setFile(null); }} className="text-xs text-red-400 hover:text-red-300">Remove</button>
                </div>
              ) : (
                <div className="space-y-3">
                  <Upload size={36} className="text-purple-400 mx-auto animate-float" />
                  <p className="text-white font-medium">{isDragActive ? 'Drop it here!' : 'Drag & drop or click to upload'}</p>
                  <p className="text-gray-500 text-xs">Supports PDF, PNG, JPG, WebP</p>
                </div>
              )}
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
              <AlertTriangle size={16} />
              <span className="text-sm">{error}</span>
            </div>
          )}

          {/* Submit */}
          <button
            id="verify-submit-btn"
            onClick={handleSubmit}
            disabled={loading}
            className="w-full neon-btn py-4 rounded-xl text-white font-bold text-base disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Analysing…' : '🔍 Verify with AI'}
          </button>
        </div>

        {/* Pipeline info */}
        <div className="glass rounded-xl p-4 border border-purple-500/10 text-center">
          <p className="text-xs text-gray-500">
            <span className="text-purple-400 font-medium">AI Pipeline: </span>
            Input → Tokenise → Word Embedding → LSTM → Dense → Sigmoid → Prediction
          </p>
        </div>
      </div>
    </>
  );
}
