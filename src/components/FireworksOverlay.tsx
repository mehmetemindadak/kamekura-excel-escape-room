import { useEffect, useRef } from 'react';

type Theme = 'dark' | 'light';

const PALETTE: Record<Theme, string[]> = {
  dark: ['#22C55E', '#10B981', '#4ADE80', '#FACC15', '#F59E0B', '#FFFFFF'],
  light: ['#107C41', '#15803D', '#10B981', '#D97706', '#F59E0B', '#166534'],
};

interface Particle { x: number; y: number; vx: number; vy: number; alpha: number; decay: number; color: string; size: number; }
interface Rocket { x: number; y: number; vx: number; vy: number; life: number; ttl: number; color: string; big: boolean; }

const SALVO_COUNT = 6;
const SALVO_PHASE = 4; // seconds
const TOTAL_TIME = 12; // seconds of launching, then auto stop

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Picks an explosion point concentrated at top and side margins so content stays readable. */
function target(w: number, h: number) {
  const r = Math.random();
  if (r < 0.35) return { x: rand(0.04, 0.2) * w, y: rand(0.1, 0.5) * h };
  if (r < 0.7) return { x: rand(0.8, 0.96) * w, y: rand(0.1, 0.5) * h };
  return { x: rand(0.25, 0.75) * w, y: rand(0.06, 0.22) * h };
}

export default function FireworksOverlay({ trigger, theme }: { trigger: number; theme: Theme }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef<Theme>(theme);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const rockets: Rocket[] = [];
    const parts: Particle[] = [];
    const small = () => w < 640;
    const colors = () => PALETTE[themeRef.current];

    const launch = (big: boolean) => {
      const t = target(w, h);
      const ttl = rand(0.7, 1.1);
      const sx = Math.max(10, Math.min(w - 10, t.x + rand(-80, 80)));
      rockets.push({
        x: sx, y: h, vx: (t.x - sx) / ttl, vy: (t.y - h) / ttl,
        life: 0, ttl, color: colors()[Math.floor(Math.random() * colors().length)], big,
      });
    };

    const explode = (r: Rocket) => {
      const pal = colors();
      const base = pal[Math.floor(Math.random() * pal.length)];
      const alt = pal[Math.floor(Math.random() * pal.length)];
      const n = Math.floor(rand(45, 61)) + (r.big ? 0 : -5);
      const speed = (r.big ? rand(4.5, 6.5) : rand(3, 4.8)) * (small() ? 0.7 : 1);
      for (let i = 0; i < n; i++) {
        const ang = (Math.PI * 2 * i) / n + rand(-0.05, 0.05);
        const sp = speed * rand(0.55, 1);
        parts.push({
          x: r.x, y: r.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
          alpha: 1, decay: rand(0.008, 0.016), color: i % 3 === 0 ? alt : base, size: rand(1.6, 2.8),
        });
      }
    };

    // schedule: 6 salvos (2 rockets each) in first 4s, then calmer single rockets until TOTAL_TIME
    const schedule: { t: number; n: number; big: boolean }[] = [];
    for (let i = 0; i < SALVO_COUNT; i++) schedule.push({ t: (i * SALVO_PHASE) / SALVO_COUNT, n: 2, big: true });
    for (let t = SALVO_PHASE + 0.8; t < TOTAL_TIME; t += rand(1.2, 2)) schedule.push({ t, n: 1, big: false });
    let si = 0;

    let raf = 0;
    let last = performance.now();
    let clock = 0;

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      clock += dt;
      const f = dt * 60;
      const dark = themeRef.current === 'dark';

      while (si < schedule.length && schedule[si].t <= clock) {
        for (let k = 0; k < schedule[si].n; k++) launch(schedule[si].big);
        si++;
      }

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.life += dt;
        r.x += r.vx * dt; r.y += r.vy * dt;
        parts.push({ x: r.x, y: r.y, vx: rand(-0.2, 0.2), vy: rand(0.2, 0.8), alpha: 0.8, decay: 0.05, color: r.color, size: 1.4 });
        if (r.life >= r.ttl) { explode(r); rockets.splice(i, 1); }
      }

      const glow = dark && parts.length < 450;
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.vx *= Math.pow(0.97, f); p.vy *= Math.pow(0.97, f);
        p.vy += 0.06 * f;
        p.x += p.vx * f; p.y += p.vy * f;
        p.alpha -= p.decay * f;
        if (p.alpha <= 0) { parts.splice(i, 1); continue; }
        ctx.globalAlpha = Math.min(1, p.alpha);
        ctx.fillStyle = p.color;
        if (glow) { ctx.shadowBlur = 8; ctx.shadowColor = p.color; } else ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        if (!dark) { ctx.strokeStyle = 'rgba(15,23,42,0.35)'; ctx.lineWidth = 0.6; ctx.stroke(); }
      }
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;

      if (si < schedule.length || rockets.length || parts.length) raf = requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, w, h);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      ctx.clearRect(0, 0, w, h);
    };
  }, [trigger]);

  return <canvas ref={canvasRef} aria-hidden className="fixed inset-0 pointer-events-none z-40" />;
}
