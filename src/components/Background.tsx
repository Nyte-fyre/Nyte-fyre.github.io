import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * Interactive night sky:
 *  - a dense, faint far starfield (pre-rendered once per resize)
 *  - drifting "constellation" stars on three depth layers that parallax with the pointer,
 *    get pushed away by it (velocity physics with damping back to a slow drift),
 *    link to nearby stars, and link to the pointer itself in aurora colours
 *  - click / tap: a shockwave ripple that scatters stars and seeds a few new ones
 *  - the occasional shooting star
 * Reduced motion: one static frame, no animation, no pointer response.
 */

type Star = {
  x: number; y: number;      // world position (px, viewport space)
  vx: number; vy: number;    // velocity (px/s)
  bx: number; by: number;    // base drift velocity it relaxes back to
  r: number;                 // core radius
  z: number;                 // depth 0.35 (far) .. 1 (near)
  tint: number;              // index into TINTS
  tw: number; ts: number;    // twinkle phase / speed
  born: number;              // ms timestamp, for fade-in
  dx: number; dy: number;    // draw position (world + parallax), filled each frame
};
type Wave = { x: number; y: number; t: number };
type Shooter = { x: number; y: number; vx: number; vy: number; life: number; max: number };

const TINTS: [number, number, number][] = [
  [232, 234, 246], // starlight
  [232, 234, 246],
  [190, 200, 255], // cool blue
  [45, 212, 191],  // teal
  [167, 139, 250], // violet
  [236, 72, 153],  // magenta
  [245, 158, 11],  // amber
];
const LINK_DIST = 150;   // star-to-star link distance
const GRAB_DIST = 230;   // star-to-pointer link distance
const PUSH_DIST = 150;   // pointer repulse radius
const PUSH_FORCE = 2600; // px/s^2 at the centre
const MAX_STARS = 240;

function glowSprite([r, g, b]: [number, number, number]) {
  const s = 64;
  const c = document.createElement("canvas");
  c.width = c.height = s;
  const x = c.getContext("2d")!;
  const grd = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  grd.addColorStop(0, `rgba(${r},${g},${b},0.9)`);
  grd.addColorStop(0.18, `rgba(${r},${g},${b},0.35)`);
  grd.addColorStop(0.5, `rgba(${r},${g},${b},0.08)`);
  grd.addColorStop(1, `rgba(${r},${g},${b},0)`);
  x.fillStyle = grd;
  x.fillRect(0, 0, s, s);
  return c;
}

export function Background() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const sprites = TINTS.map(glowSprite);
    const far = document.createElement("canvas");
    let w = 0, h = 0, dpr = 1, raf = 0, last = performance.now();
    let stars: Star[] = [];
    const waves: Wave[] = [];
    const shooters: Shooter[] = [];
    let nextShooter = performance.now() + 4000;

    // pointer: raw + smoothed (for parallax)
    const ptr = { x: -9999, y: -9999, sx: 0, sy: 0, active: false };

    const makeStar = (x: number, y: number, now: number, burst = 0): Star => {
      const z = 0.35 + Math.random() * 0.65;
      const ang = Math.random() * Math.PI * 2;
      const sp = (6 + Math.random() * 14) * z;
      const roll = Math.random();
      const tint = roll < 0.62 ? (roll < 0.4 ? 0 : 2) : 3 + Math.floor(Math.random() * 4);
      return {
        x, y,
        vx: Math.cos(ang) * (sp + burst), vy: Math.sin(ang) * (sp + burst),
        bx: Math.cos(ang) * sp, by: Math.sin(ang) * sp,
        r: (Math.random() < 0.12 ? 1.6 + Math.random() * 0.8 : 0.7 + Math.random() * 0.8) * (0.6 + z * 0.5),
        z, tint,
        tw: Math.random() * Math.PI * 2, ts: 0.6 + Math.random() * 1.6,
        born: burst ? now : now - 10_000,
        dx: x, dy: y,
      };
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      for (const c of [canvas, far]) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // far field: lots of tiny dim stars, drawn once
      const f = far.getContext("2d")!;
      f.setTransform(dpr, 0, 0, dpr, 0, 0);
      f.clearRect(0, 0, w, h);
      const n = Math.round((w * h) / 1800);
      for (let i = 0; i < n; i++) {
        const a = 0.12 + Math.random() * 0.4;
        f.fillStyle = Math.random() < 0.15 ? `rgba(190,200,255,${a})` : `rgba(232,234,246,${a})`;
        f.beginPath();
        f.arc(Math.random() * w, Math.random() * h, Math.random() * 0.7 + 0.2, 0, Math.PI * 2);
        f.fill();
      }

      // constellation stars, density scaled to the screen
      const target = Math.max(55, Math.min(200, Math.round((w * h) / 6500)));
      const now = performance.now();
      if (stars.length > target) stars.length = target;
      while (stars.length < target) stars.push(makeStar(Math.random() * w, Math.random() * h, now));
      ptr.sx = w / 2;
      ptr.sy = h / 2;
    };

    const step = (dt: number, now: number) => {
      // smoothed pointer for parallax
      const tx = ptr.active ? ptr.x : w / 2;
      const ty = ptr.active ? ptr.y : h / 2;
      const k = 1 - Math.exp(-dt * 3);
      ptr.sx += (tx - ptr.sx) * k;
      ptr.sy += (ty - ptr.sy) * k;
      const ox = (ptr.sx - w / 2) / (w / 2); // -1..1
      const oy = (ptr.sy - h / 2) / (h / 2);

      for (let i = waves.length - 1; i >= 0; i--) {
        waves[i].t += dt;
        if (waves[i].t > 1.4) waves.splice(i, 1);
      }

      const relax = 1 - Math.exp(-dt * 1.4);
      for (const s of stars) {
        // pointer repulse (stronger on nearer layers)
        if (ptr.active) {
          const ddx = s.dx - ptr.x, ddy = s.dy - ptr.y;
          const d2 = ddx * ddx + ddy * ddy;
          if (d2 < PUSH_DIST * PUSH_DIST && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const f = (1 - d / PUSH_DIST) ** 2 * PUSH_FORCE * (0.5 + s.z * 0.5);
            s.vx += (ddx / d) * f * dt;
            s.vy += (ddy / d) * f * dt;
          }
        }
        // shockwave rings push outward as they pass
        for (const wv of waves) {
          const rad = wv.t * 700;
          const ddx = s.dx - wv.x, ddy = s.dy - wv.y;
          const d = Math.hypot(ddx, ddy) || 1;
          const band = Math.abs(d - rad);
          if (band < 50) {
            const f = (1 - band / 50) * 5200 * (1 - wv.t / 1.4);
            s.vx += (ddx / d) * f * dt;
            s.vy += (ddy / d) * f * dt;
          }
        }
        // damp back toward the base drift
        s.vx += (s.bx - s.vx) * relax;
        s.vy += (s.by - s.vy) * relax;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        // wrap with a margin so stars don't pop at the edges
        const m = 40;
        if (s.x < -m) s.x += w + m * 2; else if (s.x > w + m) s.x -= w + m * 2;
        if (s.y < -m) s.y += h + m * 2; else if (s.y > h + m) s.y -= h + m * 2;
        // parallax: nearer stars shift further, opposite the pointer
        s.dx = s.x - ox * 28 * s.z;
        s.dy = s.y - oy * 20 * s.z;
        s.tw += s.ts * dt;
      }

      // shooting stars
      if (now > nextShooter) {
        nextShooter = now + 7000 + Math.random() * 9000;
        const fromLeft = Math.random() < 0.5;
        const sp = 900 + Math.random() * 500;
        const ang = (fromLeft ? 0.35 : Math.PI - 0.35) + (Math.random() - 0.5) * 0.3;
        shooters.push({ x: fromLeft ? Math.random() * w * 0.5 : w * 0.5 + Math.random() * w * 0.5, y: Math.random() * h * 0.35, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 0, max: 0.9 });
      }
      for (let i = shooters.length - 1; i >= 0; i--) {
        const sh = shooters[i];
        sh.life += dt;
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        if (sh.life > sh.max) shooters.splice(i, 1);
      }

      // trim burst-spawned extras over time
      if (stars.length > MAX_STARS) stars.splice(0, stars.length - MAX_STARS);
      return { ox, oy };
    };

    const draw = (now: number, ox: number, oy: number) => {
      ctx.clearRect(0, 0, w, h);
      // far field parallaxes a little
      ctx.globalAlpha = 1;
      ctx.drawImage(far, -ox * 6 - 6, -oy * 4 - 4, w + 12, h + 8);

      const px = ptr.x, py = ptr.y, on = ptr.active;
      ctx.lineCap = "round";

      // star-to-star constellation links
      for (let i = 0; i < stars.length; i++) {
        const a = stars[i];
        for (let j = i + 1; j < stars.length; j++) {
          const b = stars[j];
          const ddx = a.dx - b.dx;
          if (ddx > LINK_DIST || ddx < -LINK_DIST) continue;
          const ddy = a.dy - b.dy;
          if (ddy > LINK_DIST || ddy < -LINK_DIST) continue;
          const d = Math.sqrt(ddx * ddx + ddy * ddy);
          if (d > LINK_DIST) continue;
          let alpha = (1 - d / LINK_DIST) * 0.42 * (0.4 + Math.min(a.z, b.z) * 0.6);
          let near = 0;
          if (on) {
            const mx = (a.dx + b.dx) / 2 - px, my = (a.dy + b.dy) / 2 - py;
            near = Math.max(0, 1 - Math.sqrt(mx * mx + my * my) / (GRAB_DIST * 1.3));
            alpha += near * (1 - d / LINK_DIST) * 0.6;
          }
          ctx.strokeStyle = near > 0.05 ? `rgba(190,175,255,${Math.min(1, alpha)})` : `rgba(165,175,235,${alpha})`;
          ctx.lineWidth = 0.8 + near * 0.8;
          ctx.beginPath();
          ctx.moveTo(a.dx, a.dy);
          ctx.lineTo(b.dx, b.dy);
          ctx.stroke();
        }
      }

      // pointer "grab" links in aurora colours
      if (on) {
        for (const s of stars) {
          const ddx = s.dx - px, ddy = s.dy - py;
          const d = Math.sqrt(ddx * ddx + ddy * ddy);
          if (d > GRAB_DIST) continue;
          const t = 1 - d / GRAB_DIST;
          const g = ctx.createLinearGradient(px, py, s.dx, s.dy);
          g.addColorStop(0, `rgba(45,212,191,${0.9 * t})`);
          g.addColorStop(0.5, `rgba(139,92,246,${0.75 * t})`);
          g.addColorStop(1, `rgba(236,72,153,${0.5 * t})`);
          ctx.strokeStyle = g;
          ctx.lineWidth = 1 + t * 1.2;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(s.dx, s.dy);
          ctx.stroke();
        }
        // soft cursor glow
        const cg = ctx.createRadialGradient(px, py, 0, px, py, 90);
        cg.addColorStop(0, "rgba(139,92,246,0.16)");
        cg.addColorStop(1, "rgba(139,92,246,0)");
        ctx.fillStyle = cg;
        ctx.fillRect(px - 90, py - 90, 180, 180);
      }

      // shockwave rings
      for (const wv of waves) {
        const rad = wv.t * 700;
        const a = (1 - wv.t / 1.4) * 0.35;
        ctx.strokeStyle = `rgba(45,212,191,${a})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(wv.x, wv.y, rad, 0, Math.PI * 2);
        ctx.stroke();
      }

      // stars: glow sprite + crisp core
      for (const s of stars) {
        const fade = Math.min(1, (now - s.born) / 600);
        const tw = 0.7 + 0.3 * Math.sin(s.tw);
        let boost = 0;
        if (on) {
          const d = Math.hypot(s.dx - px, s.dy - py);
          boost = Math.max(0, 1 - d / GRAB_DIST);
        }
        const a = (0.55 + 0.45 * s.z) * tw * fade;
        const gs = s.r * (7 + boost * 6);
        ctx.globalAlpha = Math.min(1, a * (0.6 + boost * 0.6));
        ctx.drawImage(sprites[s.tint], s.dx - gs, s.dy - gs, gs * 2, gs * 2);
        ctx.globalAlpha = Math.min(1, a + boost * 0.3);
        const [r, g, b] = TINTS[s.tint];
        ctx.fillStyle = s.tint < 3 ? "#F4F5FF" : `rgb(${(r + 255 * 2) / 3 | 0},${(g + 255 * 2) / 3 | 0},${(b + 255 * 2) / 3 | 0})`;
        ctx.beginPath();
        ctx.arc(s.dx, s.dy, s.r * (1 + boost * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // shooting stars
      for (const sh of shooters) {
        const p = sh.life / sh.max;
        const a = Math.sin(p * Math.PI);
        const len = 0.11;
        const g = ctx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * len, sh.y - sh.vy * len);
        g.addColorStop(0, `rgba(244,245,255,${0.9 * a})`);
        g.addColorStop(0.3, `rgba(167,139,250,${0.45 * a})`);
        g.addColorStop(1, "rgba(167,139,250,0)");
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(sh.x, sh.y);
        ctx.lineTo(sh.x - sh.vx * len, sh.y - sh.vy * len);
        ctx.stroke();
      }
    };

    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const { ox, oy } = step(dt, t);
      draw(t, ox, oy);
      raf = requestAnimationFrame(loop);
    };

    resize();

    if (reduce) {
      // one static frame: links and stars, no motion
      for (const s of stars) { s.dx = s.x; s.dy = s.y; }
      draw(performance.now(), 0, 0);
      const onResize = () => { resize(); for (const s of stars) { s.dx = s.x; s.dy = s.y; } draw(performance.now(), 0, 0); };
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }

    const onMove = (e: PointerEvent) => {
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      ptr.active = true;
    };
    const onLeave = (e: MouseEvent) => {
      if (!e.relatedTarget) ptr.active = false; // pointer left the window
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") ptr.active = false; // touch: stop pushing when the finger lifts
    };
    const onDown = (e: PointerEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest("a, button, input, [role=dialog], [role=option]")) return;
      const now = performance.now();
      waves.push({ x: e.clientX, y: e.clientY, t: 0 });
      for (let i = 0; i < 4; i++) {
        stars.push(makeStar(e.clientX + (Math.random() - 0.5) * 20, e.clientY + (Math.random() - 0.5) * 20, now, 160 + Math.random() * 120));
      }
    };
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("mouseout", onLeave);
    document.addEventListener("visibilitychange", onVis);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("mouseout", onLeave);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [reduce]);

  return (
    <div aria-hidden="true">
      <div className="aurora">
        <span className="a1" />
        <span className="a2" />
        <span className="a3" />
        <span className="a4" />
      </div>
      <canvas ref={ref} className="pointer-events-none fixed inset-0 z-0" />
      <div className="vignette" />
    </div>
  );
}
