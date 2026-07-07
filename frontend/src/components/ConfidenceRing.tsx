interface Props {
  value: number; // 0–100
  size?: number;
  label?: string;
}

export default function ConfidenceRing({ value, size = 120, label = 'Confidence' }: Props) {
  const radius = (size - 16) / 2;
  const circ   = 2 * Math.PI * radius;
  const offset = circ - (value / 100) * circ;

  const color =
    value >= 70 ? '#4ade80' :
    value >= 40 ? '#facc15' :
                  '#f87171';

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size} className="rotate-[-90deg]">
        {/* Track */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke="rgba(168,85,247,0.15)" strokeWidth={8}
        />
        {/* Progress */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke={color}
          strokeWidth={8}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{
            transition: 'stroke-dashoffset 1s ease-out',
            filter: `drop-shadow(0 0 6px ${color})`,
          }}
        />
      </svg>
      <div className="text-center -mt-[${size}px] absolute">
        {/* inner text via relative positioning */}
      </div>
      {/* overlay */}
      <div
        className="flex flex-col items-center justify-center"
        style={{ marginTop: `-${size + 8}px`, height: size }}
      >
        <span className="text-2xl font-bold text-white">{value}%</span>
        <span className="text-xs text-gray-400">{label}</span>
      </div>
    </div>
  );
}
