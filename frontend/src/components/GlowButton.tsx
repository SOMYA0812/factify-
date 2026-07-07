import type { ButtonHTMLAttributes, ReactNode } from 'react';
import BorderGlow from './BorderGlow';

interface GlowButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  className?: string;
  glowClassName?: string;
  radius?: number;
}

export default function GlowButton({ children, className = '', glowClassName = '', radius = 14, ...buttonProps }: GlowButtonProps) {
  return (
    <BorderGlow
      className={`button-glow inline-grid ${glowClassName}`}
      backgroundColor="#0f0e12"
      borderRadius={radius}
      glowRadius={30}
      glowIntensity={1}
      edgeSensitivity={10}
      coneSpread={20}
      fillOpacity={0.06}
      glowColor="212 34 90"
      colors={['#ffffff', '#9fc8ff', '#f5f1df']}
    >
      <button
        {...buttonProps}
        className={`border border-white/22 bg-[#0f0e12] text-[#f6f5f2] shadow-[inset_0_0_0_1px_rgb(255_255_255_/_9%),0_0_0_1px_rgb(255_255_255_/_6%)] transition-colors hover:border-white/40 hover:bg-[#17161b] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      >
        {children}
      </button>
    </BorderGlow>
  );
}
