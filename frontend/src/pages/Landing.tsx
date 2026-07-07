import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import AppBackdrop from '../components/AppBackdrop';
import AnimatedList from '../components/AnimatedList';
import BorderGlow from '../components/BorderGlow';
import GlowButton from '../components/GlowButton';
import SiteNav from '../components/SiteNav';

const flow = [
  'Submit text, article links, PDFs, or screenshots.',
  'Review verdicts with confidence and source signals.',
  'Save important checks for later reference.',
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen overflow-hidden text-[#f6f5f2]">
      <AppBackdrop />
      <SiteNav />

      <main className="relative z-10 mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center px-5 pb-14 pt-32 text-center">
        <BorderGlow className="glow-inline mb-6" borderRadius={999} glowRadius={12} glowIntensity={0.24} animated>
          <span className="rounded-full bg-[#111014] px-3 py-1.5 text-xs font-semibold">
            AI-assisted fact checking
          </span>
        </BorderGlow>

        <h1 className="display-serif max-w-4xl text-6xl font-bold leading-[0.95] text-[#f6f5f2] sm:text-7xl lg:text-8xl">
          Verify claims before they spread.
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-7 text-zinc-300 sm:text-lg">
          Factify reviews claims, articles, PDFs, and screenshots with clear verdicts, confidence scores, and supporting source signals.
        </p>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
          <GlowButton onClick={() => navigate('/verify')} radius={10} className="group flex items-center gap-3 rounded-[10px] px-7 py-4 text-sm font-bold">
            Get started <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
          </GlowButton>
          <GlowButton onClick={() => navigate('/home')} radius={10} className="rounded-[10px] px-7 py-4 text-sm font-bold">
            Open dashboard
          </GlowButton>
        </div>

        <div className="mt-10 w-full max-w-xl text-left">
          <AnimatedList items={flow} displayScrollbar={false} showGradients={false} enableArrowNavigation={false} />
        </div>
      </main>
    </div>
  );
}
