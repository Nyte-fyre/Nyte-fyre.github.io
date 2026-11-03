import { motion, useReducedMotion } from "framer-motion";
import { Command } from "lucide-react";
import { MoonMark } from "./MoonMark";

export function Hero({ total, live, building, onSearch }: { total: number; live: number; building: number; onSearch: () => void }) {
  const reduce = useReducedMotion();
  const up = (d: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay: d, ease: [0.2, 0.8, 0.2, 1] as const } };

  return (
    <header className="relative mx-auto max-w-6xl px-5 pt-10 pb-14 sm:px-8 sm:pt-14 sm:pb-20">
      <nav className="flex items-center justify-between" aria-label="Site">
        <a href="#top" className="flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight">
          <MoonMark size={30} />
          <span>Nyte</span>
        </a>
        <button
          type="button"
          onClick={onSearch}
          className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-2 text-sm text-[#c3c7e2] backdrop-blur transition-colors hover:bg-white/[0.1]"
        >
          <span>Search</span>
          <kbd className="hidden items-center gap-0.5 rounded-md border border-white/12 px-1.5 py-0.5 font-mono text-[11px] sm:inline-flex">
            <Command size={11} aria-hidden="true" />K
          </kbd>
        </button>
      </nav>

      <div className="relative mt-16 grid items-center gap-10 sm:mt-24 md:grid-cols-[1fr_auto]">
        <div>
          <motion.p {...up(0)} className="font-mono text-xs uppercase tracking-[0.28em] text-teal">
            Built after dark, with Claude
          </motion.p>
          <motion.h1
            {...up(0.08)}
            className="mt-4 font-display text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.03em] sm:text-7xl"
          >
            <span className="text-aurora">Everything I make</span>
            <br />
            <span className="text-ink">under the Nyte sky.</span>
          </motion.h1>
          <motion.p {...up(0.16)} className="mt-6 max-w-xl text-base text-[#b4b9d6] sm:text-lg">
            WoW addons, raid tools, browser games and an art shop. Each one started as a conversation and shipped as a
            real thing you can click.
          </motion.p>
          <motion.dl {...up(0.24)} className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-sm">
            <Counter n={total} label="projects" color="var(--text)" />
            <Sep />
            <Counter n={live} label="live" color="var(--teal)" />
            <Sep />
            <Counter n={building} label="in progress" color="var(--amber)" />
          </motion.dl>
        </div>

        <div className="pointer-events-none relative hidden justify-self-center md:block" aria-hidden="true">
          <div className="float">
            <div className="absolute inset-0 -z-10 rounded-full bg-violet/30 blur-3xl" />
            <MoonMark size={220} glow />
          </div>
        </div>
      </div>
    </header>
  );
}

function Counter({ n, label, color }: { n: number; label: string; color: string }) {
  return (
    <div className="flex items-baseline gap-2">
      <dt className="sr-only">{label}</dt>
      <dd className="font-display text-2xl font-semibold tabular-nums" style={{ color }}>
        {n}
      </dd>
      <span className="text-muted" aria-hidden="true">{label}</span>
    </div>
  );
}

const Sep = () => <span className="hidden text-white/20 sm:inline" aria-hidden="true">·</span>;
