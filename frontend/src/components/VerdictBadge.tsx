import type { Verdict } from '../types';

interface Props {
  verdict: Verdict;
  size?: 'sm' | 'md' | 'lg';
}

const config = {
  TRUE:             { label: 'TRUE',           dot: 'bg-emerald-300' },
  'PARTIALLY TRUE': { label: 'PARTIAL',        dot: 'bg-stone-300'   },
  FALSE:            { label: 'FALSE',          dot: 'bg-rose-300'    },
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
      className={`inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.035] font-semibold uppercase tracking-wider text-zinc-200 ${sizes[size]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  );
}
