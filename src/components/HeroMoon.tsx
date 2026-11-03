import { useEffect } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

/**
 * Detailed crescent moon, fully vector so it stays sharp at any size:
 * limb-darkened sphere, soft terminator, maria + craters on the lit side,
 * faint earthshine on the dark side, an aurora rim and a gradient halo (no blur filters on the shape).
 * Drifts gently opposite the pointer for depth.
 */
const craters: [number, number, number][] = [
  [62, 118, 9], [78, 140, 6], [52, 92, 5.5], [92, 160, 7.5], [70, 74, 4],
  [48, 132, 4], [104, 146, 3.5], [60, 152, 3], [84, 106, 3.2], [118, 168, 4.5], [42, 112, 2.6],
];

export function HeroMoon({ size = 260 }: { size?: number }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 40, damping: 18 });
  const y = useSpring(my, { stiffness: 40, damping: 18 });

  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      mx.set(-(e.clientX / window.innerWidth - 0.5) * 22);
      my.set(-(e.clientY / window.innerHeight - 0.5) * 16);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, mx, my]);

  return (
    <motion.div style={{ x, y }}>
      <div className="float">
      <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden="true" style={{ overflow: "visible" }}>
        <defs>
          {/* halo */}
          <radialGradient id="hm-halo" cx="0.45" cy="0.55" r="0.5">
            <stop offset="0.55" stopColor="#8B5CF6" stopOpacity="0.32" />
            <stop offset="0.75" stopColor="#2DD4BF" stopOpacity="0.1" />
            <stop offset="1" stopColor="#2DD4BF" stopOpacity="0" />
          </radialGradient>
          {/* lit surface with limb darkening, light from lower left */}
          <radialGradient id="hm-lit" cx="0.32" cy="0.66" r="0.78">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="0.45" stopColor="#ECEBFA" />
            <stop offset="0.8" stopColor="#C9CBEE" />
            <stop offset="1" stopColor="#9EA3D8" />
          </radialGradient>
          {/* dark side: earthshine */}
          <radialGradient id="hm-dark" cx="0.6" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#262a52" />
            <stop offset="1" stopColor="#13152e" />
          </radialGradient>
          <radialGradient id="hm-crater" cx="0.62" cy="0.38" r="0.6">
            <stop offset="0" stopColor="#8a8fc6" stopOpacity="0.55" />
            <stop offset="0.75" stopColor="#a6aadb" stopOpacity="0.35" />
            <stop offset="0.92" stopColor="#ffffff" stopOpacity="0.28" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hm-rim" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#2DD4BF" />
            <stop offset="0.5" stopColor="#8B5CF6" />
            <stop offset="1" stopColor="#EC4899" />
          </linearGradient>
          <clipPath id="hm-sphere">
            <circle cx="100" cy="100" r="80" />
          </clipPath>
          {/* lit region = sphere minus an offset shadow disc, with a softened terminator */}
          <filter id="hm-soft" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.2" />
          </filter>
          <mask id="hm-litmask" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200">
            <rect width="200" height="200" fill="#fff" />
            <circle cx="136" cy="70" r="78" fill="#000" filter="url(#hm-soft)" />
          </mask>
        </defs>

        <circle cx="100" cy="100" r="100" fill="url(#hm-halo)" />

        <g clipPath="url(#hm-sphere)">
          <circle cx="100" cy="100" r="80" fill="url(#hm-dark)" />
          {/* faint craters on the dark side */}
          <g opacity="0.12">
            <circle cx="140" cy="88" r="8" fill="#5b609c" />
            <circle cx="122" cy="56" r="5" fill="#5b609c" />
            <circle cx="152" cy="120" r="4" fill="#5b609c" />
          </g>

          <g mask="url(#hm-litmask)">
            <circle cx="100" cy="100" r="80" fill="url(#hm-lit)" />
            {/* maria */}
            <g fill="#8d92c8" opacity="0.32">
              <ellipse cx="66" cy="108" rx="18" ry="13" transform="rotate(-25 66 108)" />
              <ellipse cx="88" cy="150" rx="15" ry="9" transform="rotate(20 88 150)" />
              <ellipse cx="50" cy="80" rx="9" ry="12" />
              <ellipse cx="112" cy="168" rx="9" ry="5" />
            </g>
            {craters.map(([cx, cy, r], i) => (
              <g key={i}>
                <circle cx={cx} cy={cy} r={r} fill="url(#hm-crater)" />
                <circle cx={cx + r * 0.15} cy={cy - r * 0.15} r={r * 0.7} fill="#7d82bb" opacity="0.22" />
              </g>
            ))}
          </g>
        </g>

        {/* aurora rim on the lit limb */}
        <circle
          cx="100" cy="100" r="80.5"
          fill="none" stroke="url(#hm-rim)" strokeWidth="1.6" opacity="0.9"
          mask="url(#hm-litmask)"
        />
        <circle cx="100" cy="100" r="80.5" fill="none" stroke="#a78bfa" strokeOpacity="0.18" strokeWidth="1" />

        {/* twin sparkle stars */}
        <g fill="#F4F5FF">
          <path d="M176 34 l1.6 5 5 1.6 -5 1.6 -1.6 5 -1.6 -5 -5 -1.6 5 -1.6z" />
          <circle cx="188" cy="62" r="1.3" opacity="0.7" />
        </g>
      </svg>
      </div>
    </motion.div>
  );
}
