import { useRef, type PointerEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, Clock } from "lucide-react";
import { categoryMeta, mainLink, type Project } from "../data/projects";
import { CategoryBadge, Constellation, Github, StatusBadge, Tag } from "./bits";

const MAX_TILT = 6;

export function Tile({
  project,
  onOpen,
  index = 0,
  compact = false,
}: {
  project: Project;
  onOpen: (p: Project, trigger: HTMLElement) => void;
  index?: number;
  compact?: boolean;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const size = compact ? "1x1" : project.size ?? "1x1";
  const accent = categoryMeta[project.category].accent;
  const link = mainLink(project);
  const soon = !link;
  const big = size === "2x2";
  const shots = project.images?.length ? project.images : null;

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotX = useSpring(useTransform(py, [0, 1], [MAX_TILT, -MAX_TILT]), { stiffness: 200, damping: 20 });
  const rotY = useSpring(useTransform(px, [0, 1], [-MAX_TILT, MAX_TILT]), { stiffness: 200, damping: 20 });

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const b = el.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width;
    const y = (e.clientY - b.top) / b.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    if (!reduce && e.pointerType === "mouse") {
      px.set(x);
      py.set(y);
    }
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  const LinkIcon = link?.kind === "github" ? Github : ArrowUpRight;

  return (
    <motion.div
      layout={!reduce}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.96, transition: { duration: 0.2, delay: 0 } }}
      transition={{ duration: 0.5, delay: reduce ? 0 : Math.min(index * 0.05, 0.4), ease: [0.2, 0.8, 0.2, 1] }}
      className={`span-${size} [perspective:1000px]`}
    >
      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={{ rotateX: reduce ? 0 : rotX, rotateY: reduce ? 0 : rotY, ["--accent" as string]: accent }}
        className={`tile group flex h-full flex-col ${soon ? "is-soon" : ""} ${
          big ? "min-h-[360px] sm:min-h-[520px]" : compact ? "min-h-[190px]" : "min-h-[250px]"
        }`}
      >
        {/* generated art */}
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 ${big ? "h-[62%]" : "h-[44%]"} ${shots ? "opacity-45" : "opacity-70"} transition-opacity duration-500 group-hover:opacity-100`}
          style={{ maskImage: "linear-gradient(to bottom, #000 20%, transparent 95%)", WebkitMaskImage: "linear-gradient(to bottom, #000 20%, transparent 95%)" }}
        >
          <Constellation seed={project.id} accent={accent} big={big} />
        </div>

        <div className="relative flex items-start justify-between gap-3 p-5 pb-0">
          <CategoryBadge category={project.category} />
          <StatusBadge status={project.status} />
        </div>

        {/* real pictures: a main shot, with an optional second one overlapping its corner */}
        {shots && (
          <div className={`pointer-events-none relative mx-6 mt-4 flex-1 ${big ? "min-h-[210px]" : "min-h-[150px]"} sm:mx-8`} aria-hidden="true">
            <img
              src={shots[0].src}
              alt=""
              loading="lazy"
              decoding="async"
              className="tile-shot absolute left-0 top-1/2 max-h-full max-w-[84%] -translate-y-1/2 -rotate-2 group-hover:rotate-0"
            />
            {shots[1] && (
              <img
                src={shots[1].src}
                alt=""
                loading="lazy"
                decoding="async"
                className="tile-shot absolute bottom-0 right-0 max-h-[64%] max-w-[40%] w-auto rotate-3 group-hover:rotate-1 group-hover:scale-105"
              />
            )}
          </div>
        )}

        <div className={`relative mt-auto flex flex-col gap-3 p-5 ${big ? "sm:p-7" : ""}`}>
          <div>
            <p className="mb-1 font-mono text-[11px] uppercase tracking-[0.18em]" style={{ color: `color-mix(in srgb, ${accent} 70%, #fff)` }}>
              {categoryMeta[project.category].chip}
            </p>
            <h3 className={`font-display font-semibold tracking-tight text-ink ${big ? "text-3xl sm:text-4xl" : "text-xl"}`}>
              <button
                type="button"
                className="tile-body cursor-pointer text-left"
                onClick={(e) => onOpen(project, e.currentTarget)}
                aria-haspopup="dialog"
              >
                {project.title}
                <span className="sr-only">, open details</span>
              </button>
            </h3>
            <p className={`mt-1.5 text-[#b4b9d6] ${big ? "text-base sm:text-lg max-w-md" : "text-sm"}`}>{project.tagline}</p>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-3">
            {!compact && (
              <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
                {project.tags.slice(0, big ? 4 : 3).map((t) => (
                  <li key={t}><Tag>{t}</Tag></li>
                ))}
              </ul>
            )}
            {link ? (
              <a
                href={link.url!}
                target="_blank"
                rel="noopener noreferrer"
                className="tile-link ml-auto inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:bg-white/[0.12]"
                aria-label={`${link.label}: ${project.title} (opens in a new tab)`}
              >
                {link.label}
                <LinkIcon size={15} className="arrow" aria-hidden="true" />
              </a>
            ) : (
              <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-dashed border-white/20 px-3 py-1.5 font-mono text-xs text-muted">
                <Clock size={13} aria-hidden="true" /> Coming soon
              </span>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
