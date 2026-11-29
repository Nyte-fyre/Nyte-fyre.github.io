import { useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check, Clock, X } from "lucide-react";
import { categoryMeta, type Project, type Status } from "../data/projects";
import { CategoryBadge, Constellation, Github, StatusBadge, Tag } from "./bits";
import { useFocusTrap } from "./useFocusTrap";
import { useIsMobile } from "./useIsMobile";

const steps: { id: Status; label: string; note: string }[] = [
  { id: "planned", label: "Planned", note: "Idea and design" },
  { id: "building", label: "Building", note: "In active development" },
  { id: "live", label: "Live", note: "Out in the world" },
];

export function Drawer({ project, onClose, returnTo }: { project: Project | null; onClose: () => void; returnTo: HTMLElement | null }) {
  const reduce = useReducedMotion();
  const mobile = useIsMobile();
  const panel = useRef<HTMLDivElement>(null);
  useFocusTrap(panel, !!project, onClose, returnTo);

  const from = reduce ? { opacity: 0 } : mobile ? { y: "100%" } : { x: "100%" };
  const to = reduce ? { opacity: 1 } : mobile ? { y: 0 } : { x: 0 };

  return (
    <AnimatePresence>
      {project && (
        <motion.div className="fixed inset-0 z-50" initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
          <motion.div
            className="absolute inset-0 bg-[#05060c]/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-title"
            initial={from}
            animate={to}
            exit={from}
            transition={{ type: reduce ? "tween" : "spring", stiffness: 320, damping: 34, duration: reduce ? 0.15 : undefined }}
            className="absolute flex flex-col overflow-hidden border-white/10 bg-[#0f1124]/95 shadow-2xl backdrop-blur-xl
                       inset-x-0 bottom-0 max-h-[88vh] rounded-t-3xl border-t
                       sm:inset-y-0 sm:right-0 sm:left-auto sm:bottom-auto sm:max-h-none sm:w-[min(480px,100vw)] sm:rounded-none sm:rounded-l-3xl sm:border-l sm:border-t-0"
            style={{ ["--accent" as string]: categoryMeta[project.category].accent }}
          >
            <div className="relative h-36 flex-none sm:h-44">
              <Constellation seed={project.id} accent={categoryMeta[project.category].accent} big />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0f1124]" />
              <div className="absolute left-1/2 top-2.5 h-1 w-10 -translate-x-1/2 rounded-full bg-white/25 sm:hidden" aria-hidden="true" />
              <button
                type="button"
                onClick={onClose}
                className="absolute right-4 top-4 inline-flex size-10 items-center justify-center rounded-full border border-white/15 bg-black/40 text-ink hover:bg-black/60"
                aria-label="Close details"
                data-autofocus
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="relative -mt-8 flex-1 overflow-y-auto overscroll-contain px-6 pb-8 sm:px-8">
              <div className="flex items-center justify-between gap-3">
                <CategoryBadge category={project.category} />
                <StatusBadge status={project.status} />
              </div>
              <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">{categoryMeta[project.category].chip}</p>
              <h2 id="drawer-title" className="mt-1 font-display text-3xl font-semibold tracking-tight">{project.title}</h2>
              <p className="mt-2 text-[#c3c7e2]">{project.tagline}</p>
              <p className="mt-5 leading-relaxed text-[#b4b9d6]">{project.description}</p>

              {project.images?.length ? (
                <>
                  <h3 className="mt-8 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Pictures</h3>
                  <ul className="mt-3 flex flex-col gap-3">
                    {project.images.map((img) => (
                      <li key={img.src}>
                        <img src={img.src} alt={img.alt} loading="lazy" decoding="async" className="mx-auto h-auto max-h-80 w-auto max-w-full rounded-xl border border-white/12" />
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}

              <h3 className="mt-8 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Built with</h3>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {project.tags.map((t) => <li key={t}><Tag>{t}</Tag></li>)}
              </ul>

              <h3 className="mt-8 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Status</h3>
              <ol className="mt-4 space-y-0">
                {steps.map((s, i) => {
                  const cur = steps.findIndex((x) => x.id === project.status);
                  const done = i < cur;
                  const now = i === cur;
                  return (
                    <li key={s.id} className="relative flex gap-4 pb-5 last:pb-0">
                      {i < steps.length - 1 && (
                        <span className={`absolute left-[11px] top-6 h-[calc(100%-18px)] w-px ${done ? "bg-[var(--accent)]" : "bg-white/12"}`} aria-hidden="true" />
                      )}
                      <span
                        className={`relative z-10 mt-0.5 inline-flex size-6 flex-none items-center justify-center rounded-full border text-[10px] ${
                          done ? "border-transparent bg-[var(--accent)] text-midnight" : now ? "border-[var(--accent)] text-[var(--accent)]" : "border-white/15 text-muted"
                        }`}
                        aria-hidden="true"
                      >
                        {done ? <Check size={13} strokeWidth={3} /> : now ? <span className="dot pulse" style={{ color: "var(--accent)" }} /> : null}
                      </span>
                      <div>
                        <p className={`font-medium ${now ? "text-ink" : done ? "text-[#c3c7e2]" : "text-muted"}`}>
                          {s.label}
                          {now && <span className="sr-only"> (current)</span>}
                        </p>
                        <p className="text-sm text-muted">{s.note}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>

              <h3 className="mt-8 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Links</h3>
              <ul className="mt-3 flex flex-col gap-2">
                {project.links.map((l) =>
                  l.url ? (
                    <li key={l.label}>
                      <a
                        href={l.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`tile-link group flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition-colors ${
                          l.kind === "primary" ? "border-[color-mix(in_srgb,var(--accent)_45%,transparent)] bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] hover:bg-[color-mix(in_srgb,var(--accent)_22%,transparent)]" : "border-white/12 bg-white/[0.04] hover:bg-white/[0.08]"
                        }`}
                      >
                        <span className="flex items-center gap-2.5 font-medium">
                          {l.kind === "github" && <Github size={16} aria-hidden="true" />}
                          {l.label}
                          <span className="sr-only"> (opens in a new tab)</span>
                        </span>
                        <span className="truncate font-mono text-xs text-muted">{new URL(l.url).host}</span>
                        <ArrowUpRight size={16} className="arrow flex-none" aria-hidden="true" />
                      </a>
                    </li>
                  ) : (
                    <li key={l.label} className="flex items-center gap-2.5 rounded-2xl border border-dashed border-white/15 px-4 py-3 text-muted">
                      <Clock size={15} aria-hidden="true" /> Coming soon
                    </li>
                  ),
                )}
              </ul>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
