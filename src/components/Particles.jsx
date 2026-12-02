import { useEffect, useRef } from 'react';

const COLORS = ['#FFD84D', '#F5A623', '#F39C12', '#FF7A3D', '#ffe9a8', '#d9541e'];
const rand = (a, b) => a + Math.random() * (b - a);

/** Subtle falling confetti + occasional soft firework bursts. Skipped entirely for prefers-reduced-motion. */
export default function Particles() {
  const ref = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, raf = 0, running = true, lastBurst = 0;
    const small = window.innerWidth < 768;
    const count = small ? 34 : 70;
    let sparks = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const makeConfetti = (initial) => ({
      x: rand(0, w), y: initial ? rand(0, h) : rand(-30, -5),
      len: rand(5, 13), wd: rand(1.2, 2.6), vy: rand(0.35, 1.1), vx: rand(-0.25, 0.25),
      rot: rand(0, 6.28), vr: rand(-0.03, 0.03), sway: rand(0, 6.28),
      c: COLORS[(Math.random() * COLORS.length) | 0], a: rand(0.25, 0.7),
    });
    const burst = () => {
      const cx = rand(w * 0.15, w * 0.85), cy = rand(h * 0.1, h * 0.4);
      const c = COLORS[(Math.random() * COLORS.length) | 0];
      const n = small ? 28 : 46;
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * 6.283 + rand(-0.05, 0.05), sp = rand(1.2, 3.2);
        sparks.push({ x: cx, y: cy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 1, d: rand(0.011, 0.02), c });
      }
    };

    resize();
    const confetti = Array.from({ length: count }, () => makeConfetti(true));

    const frame = (t) => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (const p of confetti) {
        p.y += p.vy; p.sway += 0.02; p.x += p.vx + Math.sin(p.sway) * 0.3; p.rot += p.vr;
        if (p.y > h + 20) Object.assign(p, makeConfetti(false));
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.globalAlpha = p.a; ctx.fillStyle = p.c; ctx.fillRect(-p.len / 2, -p.wd / 2, p.len, p.wd);
        ctx.restore();
      }
      if (t - lastBurst > 3800) { lastBurst = t; burst(); }
      ctx.globalCompositeOperation = 'lighter';
      for (const s of sparks) {
        s.x += s.vx; s.y += s.vy; s.vx *= 0.975; s.vy = s.vy * 0.975 + 0.025; s.life -= s.d;
        ctx.globalAlpha = Math.max(s.life, 0) * 0.55; ctx.fillStyle = s.c;
        ctx.beginPath(); ctx.arc(s.x, s.y, 1.6, 0, 6.283); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      sparks = sparks.filter((s) => s.life > 0);
      raf = requestAnimationFrame(frame);
    };
    const onVis = () => {
      running = !document.hidden;
      if (running) raf = requestAnimationFrame(frame); else cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(frame);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      running = false; cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return <canvas ref={ref} className="particles" aria-hidden="true" />;
}
