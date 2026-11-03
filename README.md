# Nyte · Projects

A single-page showcase of everything Nyte has built with Claude: a night-sky / aurora themed bento grid of
clickable project tiles. Vite + React + TypeScript, Tailwind CSS v4, Framer Motion and Lucide icons. Fully static.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + static build into dist/
npm run preview    # serve dist/ locally
```

## Add a project

Add one object to `src/data/projects.ts`. Nothing else needs to change.

```ts
{
  id: "my-thing",                 // unique, also seeds the tile's constellation art
  title: "My Thing",
  tagline: "One line for the tile.",
  description: "Two to four sentences for the detail drawer.",
  category: "web",                // addon | tool | web | shop | creative (sets the accent colour)
  status: "live",                 // live | building | planned
  featured: false,                // true = shown in the Featured row
  size: "2x1",                    // optional: 1x1 (default) | 2x1 | 2x2
  tags: ["React", "Cloudflare"],
  links: [
    { label: "Open", url: "https://example.com", kind: "primary" },
    { label: "GitHub", url: "https://github.com/Nyte-fyre/my-thing", kind: "github" },
  ],
  hidden: false,                  // true = hidden everywhere (grid, counters, search)
}
```

Where a tile shows up:

- `featured: true` puts it in the **Featured** row.
- `planned`, or `building` with no link URL yet, puts it in **In the lab**.
- Everything else goes in **More projects**. Any filter searches all visible projects.
- A tile with no link URL gets the dashed **Coming soon** style and no outbound link.

On desktop the grid has 4 columns, so a row looks balanced when its tile widths add up to 4 (`2x1` = 2).

## Discovery ("refresh the projects")

```bash
npm run discover
```

This checks GitHub (`gh` must be logged in), reads the local addon `.toc` files in `../../Addons`, and makes
a real HTTP request to every link. It writes `scripts/discovery-report.md` and **never edits `projects.ts`**:
copy the changes over by hand. Etsy and CurseForge block scripts (HTTP 403), so check those two in a browser.
Private repos are skipped. Repos that must never appear, even if made public, go in
`scripts/discover.exclude.json` (a JSON array of names). That file is gitignored, so the names stay off GitHub.

## Deploy

The build uses relative asset paths (`base: "./"`), so `dist/` works unchanged on any of these:

**GitHub Pages**: push to a public repo, then Settings > Pages > Source: GitHub Actions, with a workflow that runs
`npm ci && npm run build` and uploads `dist/` (`actions/upload-pages-artifact` + `actions/deploy-pages`).
The site is then at `https://nyte-fyre.github.io/<repo>/`.

**Cloudflare Pages**: build command `npm run build`, output directory `dist`. Or deploy straight from this PC:
`npx wrangler pages deploy dist --project-name nyte` (gives `https://nyte.pages.dev`).

**Netlify**: build command `npm run build`, publish directory `dist`.

## Privacy

Brand name only ("Nyte", GitHub `Nyte-fyre`). Don't add a legal name, email, address, employer or city.
Before deploying, search the build for anything personal:

```bash
grep -ril -e "<last name>" -e "@gmail" -e "@yahoo" dist/
```
