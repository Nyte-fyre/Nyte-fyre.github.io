import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CornerDownLeft, Search } from "lucide-react";
import { categoryMeta, mainLink, type Project } from "../data/projects";
import { categoryIcon, StatusBadge } from "./bits";
import { useFocusTrap } from "./useFocusTrap";

/** Subsequence fuzzy score: higher is better, -1 = no match. */
function score(query: string, text: string) {
  const q = query.toLowerCase().replace(/\s+/g, "");
  const t = text.toLowerCase();
  if (!q) return 0;
  const direct = t.indexOf(q);
  if (direct >= 0) return 1000 - direct;
  let ti = 0, s = 0, run = 0;
  for (const ch of q) {
    const i = t.indexOf(ch, ti);
    if (i < 0) return -1;
    run = i === ti ? run + 1 : 0;
    s += 10 + run * 5 - Math.min(i - ti, 10);
    ti = i + 1;
  }
  return s;
}

export function CommandPalette({
  open, onClose, projects, onDetails, returnTo,
}: {
  open: boolean;
  onClose: () => void;
  projects: Project[];
  onDetails: (p: Project) => void;
  returnTo: HTMLElement | null;
}) {
  const reduce = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);
  useFocusTrap(panel, open, onClose, returnTo);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[12vh]" initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
          <motion.div
            className="absolute inset-0 bg-[#05060c]/70 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label="Search projects"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-white/12 bg-[#101226] shadow-2xl ring-1 ring-violet/20 focus-within:ring-teal/40 backdrop-blur-xl"
          >
            <PaletteBody projects={projects} onClose={onClose} onDetails={onDetails} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function PaletteBody({ projects, onClose, onDetails }: { projects: Project[]; onClose: () => void; onDetails: (p: Project) => void }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);

  const results = useMemo(() => {
    if (!q.trim()) return projects;
    return projects
      .map((p) => ({
        p,
        s: Math.max(
          score(q, p.title) * 2,
          score(q, p.tags.join(" ")),
          score(q, categoryMeta[p.category].label + " " + p.tagline),
        ),
      }))
      .filter((r) => r.s >= 0)
      .sort((a, b) => b.s - a.s)
      .map((r) => r.p);
  }, [q, projects]);

  const go = (p: Project) => {
    const link = mainLink(p);
    if (link?.url) {
      window.open(link.url, "_blank", "noopener,noreferrer");
      onClose();
    } else {
      onDetails(p);
    }
  };

  const active = results[Math.min(sel, results.length - 1)];

  return (
    <>
      <div className="flex items-center gap-3 border-b border-white/10 px-4">
        <Search size={18} className="text-muted" aria-hidden="true" />
        <input
          data-autofocus
          value={q}
          onChange={(e) => { setQ(e.target.value); setSel(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, results.length - 1)); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
            else if (e.key === "Enter" && active) { e.preventDefault(); go(active); }
          }}
          placeholder="Search projects, tags, categories…"
          className="h-14 w-full bg-transparent text-base text-ink placeholder:text-muted focus:outline-none focus-visible:outline-none"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={active ? `opt-${active.id}` : undefined}
          aria-label="Search projects"
        />
        <kbd className="hidden rounded-md border border-white/12 px-1.5 py-0.5 font-mono text-[11px] text-muted sm:block">Esc</kbd>
      </div>
      <ul id="palette-list" role="listbox" aria-label="Projects" className="max-h-[50vh] overflow-y-auto p-2">
        {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-muted">Nothing under that name. Try a tag like “Lua”.</li>}
        {results.map((p, i) => {
          const Icon = categoryIcon[p.category];
          const isSel = p === active;
          return (
            <li
              key={p.id}
              id={`opt-${p.id}`}
              role="option"
              aria-selected={isSel}
              onMouseMove={() => setSel(i)}
              onClick={() => go(p)}
              className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 ${isSel ? "bg-white/[0.08]" : ""}`}
            >
              <Icon size={18} style={{ color: categoryMeta[p.category].accent }} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-ink">{p.title}</p>
                <p className="truncate text-xs text-muted">{p.tagline}</p>
              </div>
              <span className="hidden sm:block"><StatusBadge status={p.status} /></span>
              {isSel && <CornerDownLeft size={15} className="text-muted" aria-hidden="true" />}
            </li>
          );
        })}
      </ul>
      <div className="flex items-center justify-between border-t border-white/10 px-4 py-2.5 font-mono text-[11px] text-muted">
        <span>↑↓ to move · Enter to open</span>
        <span>{results.length} result{results.length === 1 ? "" : "s"}</span>
      </div>
    </>
  );
}
