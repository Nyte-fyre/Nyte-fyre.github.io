import { motion, useReducedMotion } from "framer-motion";
import type { Category, Status } from "../data/projects";

export type CatFilter = "all" | Category;
export type StatusFilter = "all" | Status;

const cats: { id: CatFilter; label: string; color: string }[] = [
  { id: "all", label: "All", color: "var(--text)" },
  { id: "addon", label: "Addons", color: "var(--amber)" },
  { id: "tool", label: "Tools", color: "var(--violet-text)" },
  { id: "web", label: "Web", color: "var(--teal)" },
  { id: "shop", label: "Shop", color: "var(--magenta)" },
  { id: "creative", label: "Creative", color: "var(--magenta)" },
];
const statuses: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "Any status" },
  { id: "live", label: "Live" },
  { id: "building", label: "Building" },
  { id: "planned", label: "Planned" },
];

export function FilterBar({
  cat, setCat, status, setStatus, counts,
}: {
  cat: CatFilter; setCat: (c: CatFilter) => void;
  status: StatusFilter; setStatus: (s: StatusFilter) => void;
  counts: Record<CatFilter, number>;
}) {
  const reduce = useReducedMotion();
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
        {cats.map((c) => {
          const active = cat === c.id;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={active}
              onClick={() => setCat(c.id)}
              className={`relative rounded-full px-3.5 py-1.5 text-sm transition-colors ${active ? "text-midnight" : "text-[#c3c7e2] hover:text-ink"}`}
            >
              {active && (
                <motion.span
                  layoutId={reduce ? undefined : "cat-pill"}
                  className="absolute inset-0 -z-0 rounded-full"
                  style={{ background: c.color }}
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              {!active && <span className="absolute inset-0 rounded-full border border-white/12 bg-white/[0.04]" />}
              <span className="relative z-10 flex items-center gap-1.5 font-medium">
                {c.label}
                {c.id !== "all" && (
                  <span className={`font-mono text-[11px] ${active ? "text-midnight/70" : "text-muted"}`}>{counts[c.id]}</span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div role="group" aria-label="Filter by status" className="inline-flex w-fit flex-wrap gap-1 rounded-full border border-white/10 bg-black/20 p-1">
        {statuses.map((s) => {
          const active = status === s.id;
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={active}
              onClick={() => setStatus(s.id)}
              className={`relative rounded-full px-3 py-1 font-mono text-xs transition-colors ${active ? "text-ink" : "text-muted hover:text-ink"}`}
            >
              {active && (
                <motion.span
                  layoutId={reduce ? undefined : "status-pill"}
                  className="absolute inset-0 rounded-full bg-white/[0.12]"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">{s.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
