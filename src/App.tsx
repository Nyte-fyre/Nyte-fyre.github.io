import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { FlaskConical } from "lucide-react";
import { mainLink, visibleProjects, type Project } from "./data/projects";
import { Background } from "./components/Background";
import { Hero } from "./components/Hero";
import { Tile } from "./components/Tile";
import { FilterBar, type CatFilter, type StatusFilter } from "./components/FilterBar";
import { Drawer } from "./components/Drawer";
import { CommandPalette } from "./components/CommandPalette";
import { MoonMark } from "./components/MoonMark";

/** "In the lab" = planned, or still building with nothing to click yet. */
const isLab = (p: Project) => p.status === "planned" || (p.status === "building" && !mainLink(p));

const featured = visibleProjects.filter((p) => p.featured);
const lab = visibleProjects.filter((p) => !p.featured && isLab(p));

export default function App() {
  const reduce = useReducedMotion();
  const [cat, setCat] = useState<CatFilter>("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [open, setOpen] = useState<Project | null>(null);
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const [palette, setPalette] = useState(false);

  const counts = useMemo(() => {
    const c = { all: 0, addon: 0, tool: 0, web: 0, shop: 0, creative: 0 } as Record<CatFilter, number>;
    for (const p of visibleProjects) {
      if (status !== "all" && p.status !== status) continue;
      c.all++;
      c[p.category]++;
    }
    return c;
  }, [status]);

  // With no filters, featured and lab projects have their own sections, so the grid skips them.
  // Any filter searches every visible project.
  const unfiltered = cat === "all" && status === "all";
  const grid = visibleProjects.filter((p) =>
    unfiltered ? !p.featured && !isLab(p) : (cat === "all" || p.category === cat) && (status === "all" || p.status === status),
  );

  const openDetails = useCallback((p: Project, el?: HTMLElement | null) => {
    setTrigger(el ?? (document.activeElement as HTMLElement | null));
    setOpen(p);
  }, []);
  const closeDrawer = useCallback(() => setOpen(null), []);
  const closePalette = useCallback(() => setPalette(false), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setTrigger(document.activeElement as HTMLElement | null);
        setOpen(null);
        setPalette((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const total = visibleProjects.length;
  const live = visibleProjects.filter((p) => p.status === "live").length;
  const building = visibleProjects.filter((p) => p.status === "building").length;

  return (
    <div id="top" className="relative min-h-screen overflow-x-clip">
      <a href="#projects" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2">
        Skip to projects
      </a>
      <Background />

      <div className="relative z-10">
        <Hero total={total} live={live} building={building} onSearch={() => { setTrigger(document.activeElement as HTMLElement); setPalette(true); }} />

        <main>
          {/* Featured */}
          <section aria-labelledby="featured-h" className="mx-auto max-w-6xl px-5 sm:px-8">
            <SectionHead id="featured-h" kicker="01" title="Featured" />
            <div className="grid grid-flow-row-dense grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((p, i) => (
                <Tile key={p.id} project={p} onOpen={openDetails} index={i} />
              ))}
            </div>
          </section>

          {/* All projects */}
          <section id="projects" aria-labelledby="all-h" className="mx-auto mt-24 max-w-6xl scroll-mt-6 px-5 sm:px-8">
            <SectionHead id="all-h" kicker="02" title={unfiltered ? "More projects" : "All projects"} />
            <FilterBar cat={cat} setCat={setCat} status={status} setStatus={setStatus} counts={counts} />
            <p className="sr-only" aria-live="polite">{grid.length} projects shown</p>
            <LayoutGroup>
              <motion.div layout={!reduce} className="mt-6 grid grid-flow-row-dense grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <AnimatePresence mode="popLayout">
                  {grid.map((p, i) => (
                    <Tile key={p.id} project={p} onOpen={openDetails} index={i} />
                  ))}
                </AnimatePresence>
              </motion.div>
            </LayoutGroup>
            {grid.length === 0 && (
              <p className="mt-6 rounded-2xl border border-dashed border-white/15 p-8 text-center text-muted">
                Nothing here yet with those filters.
              </p>
            )}
          </section>

          {/* In the lab */}
          {lab.length > 0 && (
            <section aria-labelledby="lab-h" className="mx-auto mt-24 max-w-6xl px-5 sm:px-8">
              <SectionHead id="lab-h" kicker="03" title="In the lab" icon={<FlaskConical size={18} aria-hidden="true" />}
                sub="Early ideas and work in progress. No links yet, but you can peek at the plans." />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {lab.map((p, i) => (
                  <Tile key={p.id} project={p} onOpen={openDetails} index={i} compact />
                ))}
              </div>
            </section>
          )}

          {/* About */}
          <section aria-labelledby="about-h" className="mx-auto mt-28 max-w-6xl px-5 sm:px-8">
            <div className="tile grid gap-8 p-7 sm:p-10 md:grid-cols-[auto_1fr]" style={{ ["--accent" as string]: "var(--violet)" }}>
              <MoonMark size={64} glow className="hidden md:block" />
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.24em] text-violet-300">About</p>
                <h2 id="about-h" className="mt-2 font-display text-3xl font-semibold tracking-tight">Hi, I'm Nyte.</h2>
                <p className="mt-4 max-w-2xl leading-relaxed text-[#b4b9d6]">
                  I'm a Paladin main and raid officer who builds the tools I want to exist, from WoW: Forever addons and
                  raid practice to little browser games and an art shop. Everything here was designed and coded together
                  with Claude, one conversation at a time.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href="https://github.com/Nyte-fyre"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tile-link inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-sm font-medium hover:bg-white/[0.12]"
                  >
                    GitHub: Nyte-fyre <span className="sr-only">(opens in a new tab)</span>
                  </a>
                  {/* TODO: public contact link (Discord / X) once Nyte picks one */}
                </div>
              </div>
            </div>
          </section>
        </main>

        <footer className="mx-auto mt-24 flex max-w-6xl flex-col items-center justify-between gap-4 border-t border-white/10 px-5 py-10 text-sm text-muted sm:flex-row sm:px-8">
          <div className="flex items-center gap-2.5">
            <MoonMark size={22} />
            <span>Built with Claude, after dark.</span>
          </div>
          <p>© {new Date().getFullYear()} Nyte</p>
        </footer>
      </div>

      <Drawer project={open} onClose={closeDrawer} returnTo={trigger} />
      <CommandPalette
        open={palette}
        onClose={closePalette}
        projects={visibleProjects}
        returnTo={trigger}
        onDetails={(p) => { setPalette(false); setOpen(p); }}
      />
    </div>
  );
}

function SectionHead({ id, kicker, title, sub, icon }: { id: string; kicker: string; title: string; sub?: string; icon?: React.ReactNode }) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-3">
        <span className="font-mono text-xs text-muted">{kicker}</span>
        <span className="h-px w-8 bg-white/15" aria-hidden="true" />
        <h2 id={id} className="flex items-center gap-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          {icon}
          {title}
        </h2>
      </div>
      {sub && <p className="mt-2 text-muted">{sub}</p>}
    </div>
  );
}
