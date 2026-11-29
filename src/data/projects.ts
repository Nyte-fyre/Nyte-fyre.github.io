// All site content lives here. Adding a project = adding one object below.
// Status and links were verified by Discovery on 2026-11-03 (see README "Discovery").

export type Category = "addon" | "tool" | "web" | "shop" | "creative";
export type Status = "live" | "building" | "planned";

export interface ProjectLink {
  label: string;
  url: string | null; // null = TODO / not live yet
  kind: "primary" | "github" | "other";
}

export interface Project {
  id: string;
  title: string;
  tagline: string; // one line, shown on tile
  description: string; // 2-4 sentences, shown in drawer
  category: Category;
  status: Status;
  featured?: boolean;
  size?: "1x1" | "2x1" | "2x2";
  tags: string[];
  links: ProjectLink[];
  hidden?: boolean;
  // Optional pictures (files in public/projects/). The first is the main one on the tile,
  // a second one overlaps it; the detail drawer shows them all.
  images?: { src: string; alt: string }[];
}

export const projects: Project[] = [
  // ---- Featured (in this order; the first one gets the big tile) ----
  {
    id: "paladinkit",
    title: "Nyte Lyte's Paladin Toolkit",
    tagline: "One Paladin addon: blessings, seals, buffs and cooldowns.",
    description:
      "An all-in-one Paladin addon for WoW: Forever. It combines PallyPower-style blessing coordination with WeakAuras-style tracking: seal timer, missing buffs like Righteous Fury, Kings and Might, and cooldowns. A spec setting tailors it to Holy, Protection or Retribution, and every piece can be switched off.",
    category: "addon",
    status: "live",
    featured: true,
    size: "2x2",
    tags: ["Lua", "WoW: Forever", "Paladin", "CurseForge"],
    images: [
      { src: "projects/paladinkit-settings.webp", alt: "The Paladin Toolkit settings window: spec buttons, a module checklist per spec and display options" },
      { src: "projects/paladinkit-blessings.webp", alt: "The Blessing Assignments grid, with one Blessing picked for each class and an Aura" },
    ],
    links: [
      { label: "CurseForge", url: "https://www.curseforge.com/wow/addons/nyte-lytes-paladin-toolkit", kind: "primary" },
      { label: "GitHub", url: "https://github.com/Nyte-fyre/NyteLytePaladinToolkit", kind: "github" },
    ],
  },
  {
    id: "nyte-frames",
    title: "Nyte Frames",
    tagline: "Flat, resizable unit frames, sorted tank, healer, DPS.",
    description:
      "A clean unit frame replacement for WoW: Forever: player, target, focus, party, raid (up to 25) and boss frames, with party and raid columns sorted by role. Shows incoming heals, absorbs, debuff highlights, cast bars with a latency zone and mana tick sparks, and every frame can be unlocked, dragged and resized.",
    category: "addon",
    status: "live",
    featured: true,
    tags: ["Lua", "WoW: Forever", "Unit frames", "CurseForge"],
    links: [
      { label: "CurseForge", url: "https://www.curseforge.com/wow/addons/nyte-frames", kind: "primary" },
      { label: "GitHub", url: "https://github.com/Nyte-fyre/Nyte-Frames", kind: "github" },
    ],
  },
  {
    id: "guild-website",
    title: "Guild Website",
    tagline: "A recruitment site for a WoW: Forever raiding guild.",
    description:
      "The guild's public site: raid schedule, rules, officer bios and an application form that posts straight into Discord. It reads live recruitment and raid sign-ups from the guild bot, so officers update it from Discord instead of editing code.",
    category: "web",
    status: "live",
    featured: true,
    tags: ["GitHub Pages", "Discord", "Guild tools"],
    links: [
      { label: "Visit", url: "https://nyte-fyre.github.io/FWD/", kind: "primary" },
      { label: "GitHub", url: "https://github.com/Nyte-fyre/FWD", kind: "github" },
    ],
  },
  {
    id: "guild-discord-bot",
    title: "Guild Bot",
    tagline: "Discord commands, applications and raid attendance.",
    description:
      "A Cloudflare Worker that runs the guild's Discord bot: slash commands, website applications, Discord sign-in for members, Raid-Helper calendar sync and raid attendance. It also feeds the guild website its live recruitment and raid data.",
    category: "tool",
    status: "live",
    featured: true,
    tags: ["Cloudflare Workers", "Discord", "Raid-Helper"],
    links: [{ label: "See it on the guild site", url: "https://nyte-fyre.github.io/FWD/", kind: "primary" }],
  },
  {
    id: "batgasm-casino-tracker",
    title: "Batgasm Casino Tracker",
    tagline: "Type your Twitch name, see your !gamble stats.",
    description:
      "A stats dashboard for the !gamble command in twitch.tv/batgasm. A small Cloudflare Worker reads the chat (read-only), so anyone can type their Twitch name and see their rolls, win rate, biggest wins and losses and a Bat-Coin balance line. Stream points only, no real money.",
    category: "web",
    status: "live",
    featured: true,
    tags: ["Twitch", "Cloudflare Workers", "Dashboard"],
    links: [
      { label: "Open", url: "https://nyte-fyre.github.io/batgasm-tracker/", kind: "primary" },
      { label: "GitHub", url: "https://github.com/Nyte-fyre/batgasm-tracker", kind: "github" },
    ],
  },

  // ---- Everything else ----
  {
    id: "nyte-moose-shop",
    title: "Nyte Moose",
    tagline: "Printable wall art, generated on a local GPU.",
    description:
      "An Etsy shop of printable wall art made on a local GPU with ComfyUI and run through an automated Claude Code pipeline, from prompt batches to finished listing kits. Winter botanicals are first, with nursery animals, fictional travel posters, minimalist abstract, cottagecore kitchen and ocean scenes to follow.",
    category: "shop",
    status: "live",
    size: "2x2",
    tags: ["Etsy", "ComfyUI", "Claude Code", "Printables"],
    images: [
      { src: "projects/nyte-moose-wall.webp", alt: "Three framed Christmas botanical prints, holly, poinsettia and pomegranate, hung above a bed" },
      { src: "projects/nyte-moose-poinsettia.webp", alt: "A watercolor poinsettia print on warm vintage-style paper" },
    ],
    links: [{ label: "Visit the shop", url: "https://www.etsy.com/shop/NyteMooseByNyte", kind: "primary" }],
  },
  {
    id: "boss-fight-sim",
    title: "Boss Sim",
    tagline: "A 3D raid-mechanics sandbox. Onyxia first.",
    description:
      "A browser-based 3D simulator of WoW movement and boss mechanics for practicing raid tactics. Classic Onyxia is the first full fight, in a lair traced from the real room, with a Protection Paladin kit, raid bots, replays, Warcraft Logs playback and live two-player multiplayer.",
    category: "tool",
    status: "live",
    size: "2x1",
    tags: ["Three.js", "TypeScript", "Multiplayer", "Raid tactics"],
    links: [{ label: "Play in the browser", url: "https://boss-sim.nytefyre.workers.dev", kind: "primary" }],
  },
  {
    id: "reagentroute",
    title: "ReagentRoute",
    tagline: "The cheapest profession-leveling path, priced from the live AH.",
    description:
      "A profession leveling guide that works out the cheapest path for each player and server from live Auction House data. It also builds a WeakAuras export string from your bags, bank and professions. Engineering came first; adapting it to WoW: Forever is next.",
    category: "tool",
    status: "live",
    size: "2x1",
    tags: ["Python", "Blizzard API", "WeakAuras", "Auction House"],
    links: [
      { label: "Open the tool", url: "https://reagentroute.onrender.com", kind: "primary" },
      { label: "GitHub", url: "https://github.com/Nyte-fyre/ReagentRoute", kind: "github" },
    ],
  },
  {
    id: "goblin-gambling",
    title: "Goblin Gambling Co.",
    tagline: "A joke casino inside WoW. Fake gold only.",
    description:
      "Slots and Texas Hold'em in their own window, played solo or with friends using fake Goblin Gold. Fully local, with zero effect on real gameplay or your real gold, in the spirit of the old embedded-minigame addons.",
    category: "addon",
    status: "live",
    tags: ["Lua", "WoW: Forever", "Minigame", "CurseForge"],
    links: [
      { label: "CurseForge", url: "https://www.curseforge.com/wow/addons/goblin-gambling", kind: "primary" },
      { label: "GitHub", url: "https://github.com/Nyte-fyre/goblin-gambling", kind: "github" },
    ],
  },
  {
    id: "healer-threat",
    title: "Healer Threat",
    tagline: "Warns you before you pull aggro.",
    description:
      "A healer-first threat meter for WoW: Forever that shows only the mobs you're gaining threat on. Target and focus get exact percentages and an early warning at your threshold; every other mob with a nameplate gets a threat bar and a warning when you pass the tank.",
    category: "addon",
    status: "building",
    tags: ["Lua", "WoW: Forever", "Threat", "Healing"],
    links: [{ label: "GitHub", url: "https://github.com/Nyte-fyre/ThreatForeverAddon", kind: "github" }],
  },
  {
    id: "fantasy-football-app",
    title: "Draft Room",
    tagline: "A fantasy football league companion, synced from Sleeper.",
    description:
      "A five-page web app for a Sleeper fantasy football league: a live draft board with ADP and projections, season standings computed from real matchups, trade and waiver history, live weekly matchups, and a league-specific injury report. No login; everything is cached in your own browser.",
    category: "web",
    status: "live",
    size: "2x1",
    tags: ["Sleeper API", "HTML", "Fantasy football"],
    links: [
      { label: "Open", url: "https://nyte-fyre.github.io/fantasy-draft-tracker/", kind: "primary" },
      { label: "GitHub", url: "https://github.com/Nyte-fyre/fantasy-draft-tracker", kind: "github" },
    ],
  },
  {
    id: "lord-of-the-manor",
    title: "Lord of the Manor",
    tagline: "A medieval idle game in the browser.",
    description:
      "A clicker and idle game: gather resources, grow your population, research upgrades and keep the people happy while the chronicle records your manor's story. Achievements and milestones mark the way.",
    category: "creative",
    status: "live",
    size: "2x1",
    tags: ["Idle game", "HTML", "JavaScript"],
    links: [
      { label: "Play", url: "https://nyte-fyre.github.io/lord-of-the-manor/", kind: "primary" },
      { label: "GitHub", url: "https://github.com/Nyte-fyre/lord-of-the-manor", kind: "github" },
    ],
  },
  {
    id: "sound-garden",
    title: "Sound Garden",
    tagline: "Plant seeds on a grid and they play music.",
    description:
      "A small musical toy: click the grid to plant seeds that loop as notes. Pick a tempo and a scale (pentatonic, major or minor) and the garden always stays in key, built on the Web Audio API.",
    category: "creative",
    status: "live",
    size: "2x1",
    tags: ["Web Audio", "Music", "Canvas"],
    links: [
      { label: "Play", url: "https://nyte-fyre.github.io/Sound-Garden/", kind: "primary" },
      { label: "GitHub", url: "https://github.com/Nyte-fyre/Sound-Garden", kind: "github" },
    ],
  },
  {
    id: "nyte-sky",
    title: "Nyte Sky",
    tagline: "AI-generated hip hop and rap.",
    description:
      "An AI-generated music project released under the artist name Nyte Sky on the Nyte Sky Records label, distributed through RouteNote to the major streaming platforms.",
    category: "creative",
    status: "live",
    // Hidden until more songs are out: flip to false (or delete this line) to show it.
    hidden: true,
    tags: ["Music", "AI", "Hip hop", "Spotify"],
    links: [{ label: "Listen on Spotify", url: "https://open.spotify.com/artist/6m2EVkiJMwt1VBChzw9KLv", kind: "primary" }],
  },

  // ---- In the lab (planned / early) ----
  {
    id: "survivors-meter",
    title: "SurvivorsMeter",
    tagline: "A damage meter for Azeroth Survivors.",
    description:
      "Per-spell damage, boss fights, healing, damage taken, co-op party stats and a saved history of your best runs. It reads the game's own meter API, so its numbers match the end screen.",
    category: "addon",
    status: "building",
    tags: ["Lua", "Damage meter"],
    links: [{ label: "Coming soon", url: null, kind: "primary" }],
  },
  {
    id: "guild-bank-tracker",
    title: "Guild Bank Tracker",
    tagline: "Bank snapshots, stock lists and low-stock alerts in Discord.",
    description:
      "Guild leadership tooling: guild bank inventory snapshots, raid consumable checklists, Discord stock updates and low-stock alerts. Parked until the guild has a bank on Forever.",
    category: "tool",
    status: "planned",
    tags: ["Discord", "Automation", "Guild tools"],
    links: [{ label: "Coming soon", url: null, kind: "primary" }],
  },

  // ---- Hidden by default (flip hidden to false to show) ----
  {
    id: "batgasm-storyline",
    title: "Batgasm AI Storyline",
    tagline: "A visual media piece.",
    description: "A visual media / documentary-style project.",
    category: "creative",
    status: "building",
    hidden: true,
    tags: ["Video", "AI"],
    links: [{ label: "Coming soon", url: null, kind: "primary" }],
  },
];

// ---- Derived helpers (no need to edit) ----
export const visibleProjects = projects.filter((p) => !p.hidden);

/** The link a tile opens: primary if it has a URL, else the first link with a URL. */
export function mainLink(p: Project): ProjectLink | null {
  return p.links.find((l) => l.kind === "primary" && l.url) ?? p.links.find((l) => l.url) ?? null;
}

export const categoryMeta: Record<Category, { label: string; accent: string; chip: string }> = {
  addon: { label: "Addons", accent: "var(--amber)", chip: "WoW Addon" },
  tool: { label: "Tools", accent: "var(--violet)", chip: "WoW Tool" },
  web: { label: "Web", accent: "var(--teal)", chip: "Web App" },
  shop: { label: "Shop", accent: "var(--magenta)", chip: "Shop" },
  creative: { label: "Creative", accent: "var(--magenta)", chip: "Creative" },
};

export const statusMeta: Record<Status, { label: string }> = {
  live: { label: "Live" },
  building: { label: "Building" },
  planned: { label: "Planned" },
};
