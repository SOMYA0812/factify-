import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import {
  AlertCircle,
  AudioLines,
  CheckCircle2,
  FileScan,
  FileText,
  Globe2,
  Layers2,
  Loader2,
  Mic,
  MicOff,
  ShieldCheck,
  UploadCloud,
  X,
} from 'lucide-react';
import GlowButton from '../components/GlowButton';
import { verifyFile, verifyText, verifyURL } from '../api/client';
import { useApp } from '../context/useApp';
import { nanoid } from '../utils/nanoid';

type Tab = 'text' | 'url' | 'file';

interface VerifyLocationState {
  text?: string;
}

interface ApiError {
  response?: { data?: { detail?: string } };
}

const tabs: Array<{ id: Tab; label: string; helper: string; icon: typeof FileText }> = [
  { id: 'text', label: 'Claim', helper: 'Paste a sentence or passage', icon: FileText },
  { id: 'url', label: 'Article', helper: 'Scan a public link', icon: Globe2 },
  { id: 'file', label: 'Upload', helper: 'PDF or image evidence', icon: UploadCloud },
];

const brief = [
  { label: 'Input', text: 'Exact wording gives the cleanest verdict.' },
  { label: 'Signals', text: 'Credibility, source match, and model confidence are combined.' },
  { label: 'Record', text: 'Completed reviews are saved to your history.' },
];

function LoadingOverlay() {
  const [message, setMessage] = useState(0);
  const messages = ['Reading the claim', 'Comparing source signals', 'Preparing the result'];

  useEffect(() => {
    const timer = setInterval(() => setMessage(current => Math.min(current + 1, messages.length - 1)), 850);
    return () => clearInterval(timer);
  }, [messages.length]);

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/72 px-5 backdrop-blur-sm">
      <div className="w-[min(420px,100%)] rounded-[12px] border border-white/14 bg-[#0d0c10]/95 p-7 text-center shadow-2xl">
        <Loader2 size={30} className="mx-auto mb-4 animate-spin text-[#d8e6ff]" />
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-white/80">Checking</p>
        <p className="mt-3 text-xl font-semibold">{messages[message]}</p>
      </div>
    </div>
  );
}

export default function Verify() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const { setLastResult, addToHistory } = useApp();
  const initialState = location.state as VerifyLocationState | null;

  const [tab, setTab] = useState<Tab>((params.get('tab') as Tab) || 'text');
  const [text, setText] = useState(initialState?.text || '');
  const [url, setUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);

  const activeTab = useMemo(() => tabs.find(item => item.id === tab) || tabs[0], [tab]);
  const ActiveIcon = activeTab.icon;
  const readyLabel = tab === 'text' ? `${text.trim().length} characters` : tab === 'url' ? (url ? 'Link ready' : 'Waiting for link') : file ? file.name : 'Waiting for file';

  const onDrop = useCallback((files: File[]) => {
    if (files[0]) setFile(files[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] },
    maxFiles: 1,
  });

  const toggleVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    if (listening) {
      setListening(false);
      return;
    }
    const recognition = new SR();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.onresult = event => setText(event.results[0][0].transcript);
    recognition.onend = () => setListening(false);
    recognition.start();
    setListening(true);
  };

  const resetCurrent = () => {
    setError('');
    if (tab === 'text') setText('');
    if (tab === 'url') setUrl('');
    if (tab === 'file') setFile(null);
  };

  const submit = async () => {
    setError('');
    try {
      setLoading(true);
      const result = tab === 'text' ? await submitText(text) : tab === 'url' ? await submitUrl(url) : await submitFile(file);
      setLastResult(result);
      addToHistory({
        id: nanoid(),
        text: tab === 'text' ? text.slice(0, 120) : tab === 'url' ? url : file?.name || 'Uploaded file',
        verdict: result.verdict,
        confidence: result.confidence,
        analysed_at: result.analysed_at,
      });
      navigate('/results');
    } catch (caught: unknown) {
      const apiError = caught as ApiError;
      setError(apiError.response?.data?.detail || (caught instanceof Error ? caught.message : 'Check failed.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {loading && <LoadingOverlay />}
      <div className="mx-auto -mt-2 max-w-[100rem] space-y-6 sm:-mt-4">
        <header className="grid gap-5 xl:grid-cols-[0.94fr_1.06fr] xl:items-start">
          <div>
            <h1 className="display-serif max-w-3xl text-6xl font-bold leading-none sm:text-7xl">Verify a claim.</h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-zinc-400">
              Submit a claim, article, PDF, or screenshot. Factify returns a verdict, confidence score, and supporting evidence signals.
            </p>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            {brief.map(item => (
              <div key={item.label} className="rounded-[10px] border border-white/10 bg-white/[0.035] px-4 py-3">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-zinc-500">{item.label}</p>
                <p className="mt-1 text-sm text-zinc-300">{item.text}</p>
              </div>
            ))}
          </div>
        </header>

        <section className="grid gap-5 xl:grid-cols-[0.72fr_1.28fr]">
          <aside className="space-y-3">
            <div className="site-surface p-3">
              {tabs.map(({ id, label, helper, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => {
                    setTab(id);
                    setError('');
                  }}
                  className={`mb-2 flex w-full items-center gap-3 rounded-[10px] border p-3 text-left transition-colors last:mb-0 ${
                    tab === id ? 'border-white/28 bg-white/[0.09]' : 'border-white/8 bg-black/10 hover:bg-white/[0.045]'
                  }`}
                >
                  <span className={`grid h-10 w-10 place-items-center rounded-[8px] border ${tab === id ? 'border-[#bcd7ff]/35 bg-[#bcd7ff]/10 text-[#d8e6ff]' : 'border-white/10 text-zinc-400'}`}>
                    <Icon size={18} />
                  </span>
                  <span>
                    <span className="block text-sm font-bold">{label}</span>
                    <span className="mt-0.5 block text-xs text-zinc-500">{helper}</span>
                  </span>
                </button>
              ))}
            </div>

            <div className="site-surface p-5">
              <div className="mb-5 flex items-center gap-2">
                <ShieldCheck size={18} className="text-[#d8e6ff]" />
                <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-zinc-300">Review steps</h2>
              </div>
              <div className="space-y-4">
                {[
                  { icon: FileScan, label: 'Prepare evidence', value: readyLabel },
                  { icon: Layers2, label: 'Analyze signals', value: 'Source and model indicators' },
                  { icon: CheckCircle2, label: 'Show verdict', value: 'Available in history' },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex gap-3">
                    <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-[8px] border border-white/10 bg-white/[0.035] text-zinc-300">
                      <Icon size={15} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{label}</p>
                      <p className="mt-0.5 text-xs text-zinc-500">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          <section className="site-surface p-4 sm:p-5">
            <div className="mb-5 flex flex-col justify-between gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-[9px] border border-white/12 bg-white/[0.04] text-[#d8e6ff]">
                  <ActiveIcon size={20} />
                </span>
                <div>
                  <h2 className="text-xl font-bold">{activeTab.label} input</h2>
                  <p className="text-sm text-zinc-500">{activeTab.helper}</p>
                </div>
              </div>
              <span className="rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-xs font-semibold text-zinc-400">{readyLabel}</span>
            </div>

            {tab === 'text' && (
              <>
                <textarea
                  value={text}
                  onChange={event => setText(event.target.value)}
                  placeholder="Paste the exact claim or paragraph here."
                  className="min-h-[330px] w-full resize-none rounded-[10px] border border-white/12 bg-black/28 p-5 text-[15px] leading-7 text-[#f6f5f2] outline-none transition-colors placeholder:text-zinc-600 focus:border-white/24"
                />
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500">
                  <span>Add enough detail for a reliable result.</span>
                  <div className="flex gap-4">
                    <button type="button" onClick={toggleVoice} className="flex items-center gap-1.5 hover:text-white">
                      {listening ? <MicOff size={14} /> : <Mic size={14} />}
                      {listening ? 'stop voice' : 'voice'}
                    </button>
                    {text && (
                      <button type="button" onClick={resetCurrent} className="flex items-center gap-1.5 hover:text-white">
                        <X size={14} /> clear
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}

            {tab === 'url' && (
              <div className="rounded-[10px] border border-white/12 bg-black/24 p-4">
                <label>
                  <span className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-300">
                    <Globe2 size={16} /> Public article URL
                  </span>
                  <input
                    value={url}
                    onChange={event => setUrl(event.target.value)}
                    placeholder="https://example.com/story"
                    className="w-full rounded-[9px] border border-white/12 bg-[#08070b] px-4 py-4 text-sm outline-none transition-colors placeholder:text-zinc-600 focus:border-white/28"
                  />
                </label>
                <p className="mt-4 text-sm leading-6 text-zinc-500">Use the original article when possible. Short links and social previews often hide the evidence Factify needs.</p>
              </div>
            )}

            {tab === 'file' && (
              <div
                {...getRootProps()}
                className={`cursor-pointer rounded-[10px] border border-dashed p-10 text-center transition-colors ${
                  isDragActive ? 'border-[#bcd7ff]/45 bg-[#bcd7ff]/8' : 'border-white/16 bg-black/24 hover:bg-white/[0.04]'
                }`}
              >
                <input {...getInputProps()} />
                <UploadCloud size={34} className="mx-auto mb-4 text-[#d8e6ff]" />
                <p className="text-xl font-bold">{file ? file.name : 'Drop a PDF or image'}</p>
                <p className="mt-2 text-sm text-zinc-500">{file ? `${(file.size / 1024).toFixed(1)} KB selected` : 'PDF, PNG, JPG, JPEG, or WebP'}</p>
              </div>
            )}

            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-[10px] border border-rose-300/18 bg-rose-400/[0.06] px-4 py-3 text-sm text-rose-100">
                <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
              </div>
            )}

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <GlowButton onClick={submit} disabled={loading} radius={10} glowClassName="w-full sm:w-auto" className="flex w-full items-center justify-center gap-2 rounded-[10px] px-6 py-4 text-sm font-bold sm:w-auto">
                <AudioLines size={16} /> Run verification
              </GlowButton>
              <button type="button" onClick={resetCurrent} className="rounded-[10px] border border-white/10 bg-white/[0.025] px-5 py-4 text-sm font-bold text-zinc-400 transition-colors hover:border-white/20 hover:text-white">
                Reset input
              </button>
            </div>
          </section>
        </section>
      </div>
    </>
  );
}

async function submitText(text: string) {
  if (text.trim().length < 20) throw new Error('Enter at least 20 characters.');
  return verifyText(text.trim());
}

async function submitUrl(url: string) {
  if (!url.trim()) throw new Error('Enter a URL.');
  return verifyURL(url.trim());
}

async function submitFile(file: File | null) {
  if (!file) throw new Error('Upload a file.');
  return verifyFile(file);
}
