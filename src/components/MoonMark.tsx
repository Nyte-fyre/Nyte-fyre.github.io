import { useId } from "react";

/** Crescent-moon mark in the aurora gradient. */
export function MoonMark({ size = 32, className = "", glow = false }: { size?: number; className?: string; glow?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="55%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>
        <mask id={`m${id}`}>
          <rect width="64" height="64" fill="#fff" />
          <circle cx="42" cy="24" r="22" fill="#000" />
        </mask>
        {glow && (
          <filter id={`f${id}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        )}
      </defs>
      {glow && <circle cx="30" cy="34" r="24" fill={`url(#g${id})`} mask={`url(#m${id})`} filter={`url(#f${id})`} opacity="0.7" />}
      <circle cx="30" cy="34" r="24" fill={`url(#g${id})`} mask={`url(#m${id})`} />
      <circle cx="50" cy="12" r="1.6" fill="#E8EAF6" />
      <circle cx="57" cy="22" r="1" fill="#E8EAF6" opacity=".7" />
    </svg>
  );
}
