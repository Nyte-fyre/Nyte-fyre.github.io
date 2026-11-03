/**
 * Discovery: "refresh the projects".
 *
 *   npm run discover
 *
 * Checks what is really live and writes scripts/discovery-report.md for review.
 * It NEVER edits src/data/projects.ts: copy the suggestions over by hand so
 * hand-written blurbs are never overwritten.
 *
 * What it checks:
 *  1. GitHub (needs `gh` logged in): public repos of Nyte-fyre, their Pages URL,
 *     homepage, and whether each repo is already on the site.
 *  2. Local addon folders (../../Addons/*): .toc Title / Version / X-Curse-Project-ID.
 *  3. Every URL in projects.ts gets a real HTTP request (2xx/3xx = live).
 *     Etsy and CurseForge block scripts (403): those are flagged "check in a browser".
 *
 * Private repos are skipped entirely, and some are excluded by name (below).
 */
import { execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { projects } from "../src/data/projects";

const OWNER = "Nyte-fyre";
const here = dirname(fileURLToPath(import.meta.url));
const ADDONS_DIR = resolve(here, "../../../Addons");
// Repos to never show, link or mention, even if they turn public. Kept in a local,
// gitignored file (scripts/discover.exclude.json, a JSON array of repo names) so
// the names themselves never land in this public repo.
const excludeFile = join(here, "discover.exclude.json");
const EXCLUDED = new Set<string>(
  existsSync(excludeFile) ? (JSON.parse(readFileSync(excludeFile, "utf8")) as string[]).map((s) => s.toLowerCase()) : [],
);
// Public but intentionally not their own tile (empty or folded into another project).
const NOT_A_TILE = new Set(["professiontoolkit"]);
const BOT_BLOCKED = ["etsy.com", "curseforge.com"];

type Row = { project: string; status: string; url: string; evidence: string };
const rows: Row[] = [];
const notes: string[] = [];

function sh(cmd: string): string | null {
  try {
    return execSync(cmd, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return null;
  }
}

async function probe(url: string): Promise<{ ok: boolean; code: number | string }> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      // Render's free tier cold-starts slowly, so allow a long timeout and one retry.
      const res = await fetch(url, {
        redirect: "follow",
        signal: AbortSignal.timeout(60_000),
        headers: { "user-agent": "Mozilla/5.0 (NyteHub discovery)" },
      });
      if (res.status < 400) return { ok: true, code: res.status };
      if (attempt === 1) return { ok: false, code: res.status };
    } catch (e) {
      if (attempt === 1) return { ok: false, code: (e as Error).name };
    }
  }
  return { ok: false, code: "?" };
}

async function main() {
  const urlsOnSite = new Set(projects.flatMap((p) => p.links.map((l) => l.url).filter(Boolean)) as string[]);

  // 1. GitHub
  const raw = sh(`gh repo list ${OWNER} --limit 100 --json name,description,homepageUrl,visibility,url`);
  if (!raw) {
    notes.push("GitHub: `gh` not available or not logged in; skipped.");
  } else {
    const repos = (JSON.parse(raw) as { name: string; description: string; homepageUrl: string; visibility: string; url: string }[])
      .filter((r) => r.visibility === "PUBLIC" && !EXCLUDED.has(r.name.toLowerCase()));
    for (const r of repos) {
      const pages = sh(`gh api repos/${OWNER}/${r.name}/pages --jq .html_url`)?.trim();
      const onSite = urlsOnSite.has(r.url) || (pages && urlsOnSite.has(pages));
      if (!onSite && !NOT_A_TILE.has(r.name.toLowerCase())) {
        notes.push(`NEW? Public repo **${r.name}** is not on the site yet: "${r.description ?? ""}"${pages ? ` (Pages: ${pages})` : ""}`);
      }
      if (pages && !urlsOnSite.has(pages)) notes.push(`Repo ${r.name} has a Pages site not linked yet: ${pages}`);
      if (r.homepageUrl && !urlsOnSite.has(r.homepageUrl)) notes.push(`Repo ${r.name} homepage not linked yet: ${r.homepageUrl}`);
    }
  }

  // 2. Local addon .toc files
  if (existsSync(ADDONS_DIR)) {
    for (const dir of readdirSync(ADDONS_DIR, { withFileTypes: true }).filter((d) => d.isDirectory())) {
      const base = join(ADDONS_DIR, dir.name);
      const tocs = [join(base, `${dir.name}.toc`), ...readdirSync(base).map((s) => join(base, s, `${s}.toc`))].filter(existsSync);
      for (const toc of tocs) {
        const txt = readFileSync(toc, "utf8");
        const get = (k: string) => txt.match(new RegExp(`^## ${k}:\\s*(.+)$`, "m"))?.[1].trim();
        const cf = get("X-Curse-Project-ID");
        notes.push(`Addon ${get("Title") ?? dir.name} v${get("Version") ?? "?"}${cf ? `: CurseForge project ${cf} (https://www.curseforge.com/projects/${cf})` : ": no CurseForge ID"}`);
      }
    }
  } else {
    notes.push(`Local addons folder not found at ${ADDONS_DIR}; skipped.`);
  }

  // 3. Probe every link on the site
  for (const p of projects.filter((x) => !x.hidden)) {
    const withUrl = p.links.filter((l) => l.url);
    if (!withUrl.length) {
      rows.push({ project: p.title, status: `${p.status} (no link)`, url: "-", evidence: "Coming soon tile" });
      continue;
    }
    for (const l of withUrl) {
      const url = l.url!;
      const r = await probe(url);
      const blocked = !r.ok && r.code === 403 && BOT_BLOCKED.some((h) => url.includes(h));
      const verdict = r.ok ? "OK" : blocked ? "403: bot-blocked, check in a browser" : `DOWN (${r.code})`;
      rows.push({ project: p.title, status: p.status, url, evidence: `${l.label}: ${verdict}` });
      if (!r.ok && !blocked && p.status === "live") notes.push(`**${p.title}** is marked live but ${url} returned ${r.code}.`);
    }
  }

  const md = [
    `# Discovery report (${new Date().toISOString().slice(0, 10)})`,
    "",
    "Review, then edit `src/data/projects.ts` by hand. This script never changes it.",
    "",
    "| Project | Status on site | URL | Evidence |",
    "|---|---|---|---|",
    ...rows.map((r) => `| ${r.project} | ${r.status} | ${r.url} | ${r.evidence} |`),
    "",
    "## Notes and suggestions",
    "",
    ...notes.map((n) => `- ${n}`),
    "",
  ].join("\n");
  const out = join(here, "discovery-report.md");
  writeFileSync(out, md);
  console.log(md);
  console.log(`\nWrote ${out}`);
}

main();
