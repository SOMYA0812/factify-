import SpotlightCard from "../components/SpotlightCard";
import TrueFocus from "../components/TrueFocus";
import FallingText from "../components/FallingText";
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Shield, ArrowRight, Activity, Eye, CheckCircle } from 'lucide-react';

/* ── Animated particle canvas ──────────────────────────────── */
function ParticleCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx    = canvas.getContext('2d')!;
    let frame: number;

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 80 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.8 + 0.4,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      alpha: Math.random() * 0.6 + 0.2,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width)  p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,23,68,${p.alpha})`;
        ctx.fill();
      });
      // Connect nearby
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const d  = Math.sqrt(dx*dx + dy*dy);
          if (d < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(255,23,68,${0.12 * (1 - d/120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={ref} className="absolute inset-0 w-full h-full" />;
}

/* ── Animated orbit ring ────────────────────────────────────── */
function OrbitRing({ radius, duration, children }: { radius: number; duration: number; children?: React.ReactNode }) {
  return (
    <div
      className="absolute rounded-full border border-red-500/20"
      style={{
        width: radius * 2, height: radius * 2,
        top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        animation: `spin-slow ${duration}s linear infinite`,
      }}
    >
      {children}
    </div>
  );
}

const features = [
  { icon: Shield,      title: 'LSTM Deep Learning',  desc: 'Neural network trained on thousands of news articles' },
  { icon: Activity,    title: 'Real-time Analysis',  desc: 'Instant fact-checking with confidence scoring'        },
  { icon: Eye,         title: 'Multi-source Verify', desc: 'Cross-referenced against 12+ trusted databases'       },
  { icon: CheckCircle, title: '97% Accuracy',        desc: 'State-of-the-art precision on fake news detection'    },
];

export default function Landing() {
  const navigate = useNavigate();
  return (
    <div className="relative min-h-screen gradient-bg overflow-hidden flex flex-col">
      <ParticleCanvas />

      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,23,68,1) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(255,23,68,1) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Radial glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2
                      w-[600px] h-[600px] rounded-full
                      bg-red-700/12 blur-[120px] pointer-events-none" />

      {/* Nav bar */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl neon-btn flex items-center justify-center animate-pulse-neon">
            <Zap size={20} className="text-white" />
          </div>
          <span className="text-2xl font-extrabold neon-text tracking-wide">Factify</span>
        </div>
        <button
          onClick={() => navigate('/home')}
          className="neon-btn px-5 py-2 rounded-xl text-white font-semibold text-sm"
        >
          Launch App
        </button>
      </nav>

      {/* Hero */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-4 py-16">
        {/* Orbit rings */}
        <div className="relative mb-16">
          <OrbitRing radius={90}  duration={12} />
          <OrbitRing radius={130} duration={20} />
          <OrbitRing radius={170} duration={30} />

          {/* Centre logo */}
          <div className="relative z-10 w-28 h-28 rounded-3xl neon-btn animate-float
                          flex items-center justify-center mx-auto shadow-2xl">
            <Zap size={52} className="text-white drop-shadow-lg" />
          </div>
        </div>

        {/* Headline */}
        <div className="space-y-4 animate-fade-up max-w-3xl">
          <div className="inline-flex items-center gap-2 glass px-4 py-1.5 rounded-full border border-red-700/35 mb-2">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-gray-300 font-medium">Powered by TensorFlow LSTM</span>
          </div>
          <div className="flex items-center justify-center min-h-[100px] sm:min-h-[140px] py-2">
            <TrueFocus
              sentence="Uncover the Truth."
              manualMode={false}
              blurAmount={6}
              borderColor="#ff1744"
              glowColor="rgba(255, 23, 68, 0.7)"
              animationDuration={0.8}
              pauseBetweenAnimations={1.5}
              wordClassName="text-5xl sm:text-7xl md:text-8xl font-black bg-gradient-to-r from-red-300 via-rose-400 to-orange-300 bg-clip-text text-transparent"
              containerClassName="gap-3 sm:gap-5"
            />
          </div>
          <p className="text-xl sm:text-2xl font-light text-red-200/80 leading-relaxed">
            Stop the Misinformation.
          </p>
          <div className="h-32 max-w-xl mx-auto z-10 w-full">
            <FallingText
              text="AI-powered fact-checking using deep learning. Paste text, drop a URL, upload a PDF — get an instant verdict backed by 12+ trusted sources."
              highlightWords={["AI-powered", "fact-checking", "deep", "learning", "verdict", "sources"]}
              highlightClass="text-red-400 font-bold"
              trigger="hover"
              backgroundColor="transparent"
              wireframes={false}
              gravity={0.56}
              fontSize="1rem"
              mouseConstraintStiffness={0.9}
            />
          </div>
        </div>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row gap-4 mt-10 animate-fade-up delay-200">
          <button
            id="get-started-btn"
            onClick={() => navigate('/home')}
            className="neon-btn px-8 py-4 rounded-2xl text-white font-bold text-lg
                       flex items-center gap-3 group"
          >
            Get Started
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
          <button
            onClick={() => navigate('/verify')}
            className="glass neon-border px-8 py-4 rounded-2xl text-red-300 font-semibold
                       hover:bg-red-500/10 transition-all text-lg"
          >
            Verify Now
          </button>
        </div>

        {/* Stats row */}
        <div className="flex flex-wrap justify-center gap-8 mt-16 animate-fade-up delay-300">
          {[['10M+', 'Articles Verified'], ['97%', 'Accuracy Rate'], ['12+', 'Trusted Sources'], ['<1s', 'Response Time']].map(([val, lbl]) => (
            <div key={lbl} className="text-center">
              <p className="text-3xl font-black neon-text">{val}</p>
              <p className="text-xs text-gray-400 mt-1">{lbl}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Feature cards */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 px-6 pb-16 max-w-7xl mx-auto w-full">
        {features.map(({ icon: Icon, title, desc }, i) => (
          <div
            key={title}
            className={`glass rounded-2xl p-5 border border-red-800/25
                        hover:border-red-600/50 hover:-translate-y-1 transition-all duration-300
                        animate-fade-up delay-${(i + 1) * 100}`}
          >
            <div className="w-10 h-10 rounded-xl bg-red-700/20 flex items-center justify-center mb-3">
              <Icon size={20} className="text-red-400" />
            </div>
            <h3 className="text-white font-semibold text-sm mb-1">{title}</h3>
            <p className="text-red-200/50 text-xs leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="relative z-10 text-center pb-6 text-gray-500 text-xs">
        © 2026 Factify · AI-Powered Fact Checking
      </div>
    </div>
  );
}
