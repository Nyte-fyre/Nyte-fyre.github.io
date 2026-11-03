import { Gamepad2, Swords, Globe, ShoppingBag, Sparkles, type LucideIcon } from "lucide-react";
import { categoryMeta, statusMeta, type Category, type Status } from "../data/projects";

export const categoryIcon: Record<Category, LucideIcon> = {
  addon: Gamepad2,
  tool: Swords,
  web: Globe,
  shop: ShoppingBag,
  creative: Sparkles,
};

const statusColor: Record<Status, string> = {
  live: "var(--teal)",
  building: "var(--amber)",
  planned: "var(--muted)",
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/25 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider"
      style={{ color: statusColor[status] }}
    >
      <span className={`dot ${status === "live" ? "pulse" : ""}`} aria-hidden="true" />
      <span className="text-ink/90">{statusMeta[status].label}</span>
    </span>
  );
}

export function CategoryBadge({ category }: { category: Category }) {
  const Icon = categoryIcon[category];
  const accent = categoryMeta[category].accent;
  return (
    <span
      className="inline-flex size-10 items-center justify-center rounded-xl border"
      style={{
        color: accent,
        borderColor: `color-mix(in srgb, ${accent} 35%, transparent)`,
        background: `color-mix(in srgb, ${accent} 12%, transparent)`,
      }}
      aria-hidden="true"
    >
      <Icon size={20} strokeWidth={1.75} />
    </span>
  );
}

export function Tag({ children }: { children: string }) {
  return (
    <span className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-[#a9aed0]">
      {children}
    </span>
  );
}

/** Tiny seeded PRNG so each project gets its own stable constellation. */
function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Generated constellation art, unique per project id, tinted by category accent. */
export function Constellation({ seed, accent, big = false }: { seed: string; accent: string; big?: boolean }) {
  const r = rng(seed);
  const n = big ? 9 : 6;
  const pts = Array.from({ length: n }, (_, i) => ({
    x: 12 + (i / (n - 1)) * 176 + (r() - 0.5) * 24,
    y: 18 + r() * 84,
    s: 1.2 + r() * 2.2,
  }));
  const extra = Array.from({ length: big ? 40 : 22 }, () => ({ x: r() * 200, y: r() * 120, s: r() * 0.9 + 0.2 }));
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  return (
    <svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
      {extra.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.s} fill="#E8EAF6" opacity={0.25 + p.s * 0.3} />
      ))}
      <path d={d} fill="none" stroke={accent} strokeOpacity="0.45" strokeWidth="0.8" strokeDasharray="2 3" />
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={p.s * 2.6} fill={accent} opacity="0.14" />
          <circle cx={p.x} cy={p.y} r={p.s} fill="#F4F5FF" />
        </g>
      ))}
    </svg>
  );
}

/** GitHub mark (Lucide no longer ships brand icons). */
export function Github({ size = 16, className = "" }: { size?: number; className?: string; "aria-hidden"?: boolean | "true" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}
