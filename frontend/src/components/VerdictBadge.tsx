import type { Verdict } from '../types';

interface Props {
  verdict: Verdict;
  size?: 'sm' | 'md' | 'lg';
}

const config = {
  TRUE:             { label: 'TRUE',           bg: 'bg-green-500/20',  border: 'border-green-400/50',  text: 'text-green-300',  glow: '0 0 20px rgba(74,222,128,0.4)'  },
  'PARTIALLY TRUE': { label: 'PARTIALLY TRUE', bg: 'bg-yellow-500/20', border: 'border-yellow-400/50', text: 'text-yellow-300', glow: '0 0 20px rgba(250,204,21,0.4)'   },
  FALSE:            { label: 'FALSE',          bg: 'bg-red-500/20',    border: 'border-red-400/50',    text: 'text-red-300',    glow: '0 0 20px rgba(248,113,113,0.4)'  },
};

const sizes = {
  sm: 'text-xs px-2 py-0.5',
  md: 'text-sm px-3 py-1',
  lg: 'text-base px-5 py-2 font-bold tracking-widest',
};

export default function VerdictBadge({ verdict, size = 'md' }: Props) {
  const c = config[verdict];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold uppercase tracking-wider
        ${c.bg} ${c.border} ${c.text} ${sizes[size]}`}
      style={{ boxShadow: c.glow }}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${
        verdict === 'TRUE' ? 'bg-green-400' :
        verdict === 'PARTIALLY TRUE' ? 'bg-yellow-400' : 'bg-red-400'
      } animate-pulse`} />
      {c.label}
    </span>
  );
}
