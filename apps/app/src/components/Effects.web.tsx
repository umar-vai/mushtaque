import { useEffect, useRef } from 'react';
import { EFFECT_COUNT, effectColor } from '@/lib/effects';
import { useTheme } from '@/theme/ThemeProvider';
import { useReducedMotion } from './Motion';

type Particle = { x: number; y: number; s: number; a: number; b: number };

/**
 * Moving background on a canvas that never takes clicks. It is blended with the page ("screen" on dark,
 * "multiply" on light), so it reads as passing behind the text instead of covering it.
 */
export function Effects() {
  const { c, effect, isDark, mono } = useTheme();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLCanvasElement>(null);
  const color = mono ? c.ink : effectColor(effect, isDark);
  const on = effect !== 'none' && !reduced;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!on || !canvas || !ctx) return;
    let w = 0, h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    const count = Math.round(EFFECT_COUNT[effect] * (w > 900 ? 1.6 : 1));
    const parts: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h, s: 0.6 + Math.random() * 0.8, a: Math.random() * 6.28, b: Math.random() * 6.28,
    }));

    // A soft light with a bright core, drawn once and stamped for every firefly.
    const light = document.createElement('canvas');
    light.width = light.height = 64;
    const l = light.getContext('2d')!;
    const g = l.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, color); g.addColorStop(0.14, color); g.addColorStop(0.3, color + '55'); g.addColorStop(1, color + '00');
    l.fillStyle = g; l.fillRect(0, 0, 64, 64);

    const draw: Record<string, (p: Particle, t: number, dt: number) => void> = {
      fireflies(p, t, dt) {
        p.x += (Math.sin(t * 0.5 + p.a) * 16 + Math.cos(t * 0.21 + p.b) * 10) * dt;
        p.y += (Math.cos(t * 0.37 + p.b) * 13 - 5) * dt;
        const blink = Math.max(0, Math.sin(t * 1.1 * p.s + p.a * 3)) ** 2;
        ctx.globalAlpha = 0.12 + 0.78 * blink;
        const size = 22 * p.s;
        ctx.drawImage(light, p.x - size / 2, p.y - size / 2, size, size);
      },
      stars(p, t) {
        const r = (2 + 3 * p.s) * (0.7 + 0.3 * Math.sin(t * 1.4 + p.a));
        ctx.globalAlpha = 0.1 + 0.5 * Math.max(0, Math.sin(t * 0.8 * p.s + p.b)) ** 2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - r);
        ctx.quadraticCurveTo(p.x, p.y, p.x + r, p.y);
        ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + r);
        ctx.quadraticCurveTo(p.x, p.y, p.x - r, p.y);
        ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - r);
        ctx.fill();
      },
      leaves(p, t, dt) {
        p.y += 24 * p.s * dt;
        p.x += Math.sin(t * 0.9 + p.a) * 28 * dt;
        const r = 8 * p.s;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.sin(t * 0.7 + p.b) * 1.2 + p.a);
        ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(t * 1.2 * p.s + p.b)));
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.moveTo(-r, 0);
        ctx.quadraticCurveTo(0, -r * 0.8, r, 0);
        ctx.quadraticCurveTo(0, r * 0.8, -r, 0);
        ctx.fill();
        ctx.restore();
      },
      birds(p, t, dt) {
        p.x += (22 + 26 * p.s) * dt;
        p.y += Math.sin(t * 0.6 + p.a) * 7 * dt;
        const span = 9 * p.s;
        // Wings beat for a while, then the bird glides.
        const flap = Math.sin(t * 7 * p.s + p.b) * (Math.sin(t * 0.5 + p.a) > -0.2 ? 1 : 0.15);
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 1.6 * p.s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x - span, p.y - flap * span * 0.6);
        ctx.quadraticCurveTo(p.x - span * 0.4, p.y - span * 0.45, p.x, p.y);
        ctx.quadraticCurveTo(p.x + span * 0.4, p.y - span * 0.45, p.x + span, p.y - flap * span * 0.6);
        ctx.stroke();
      },
    };

    let frame = 0, last = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < 30) return; // about 30 frames a second is enough and saves battery
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = ctx.strokeStyle = color;
      for (const p of parts) {
        draw[effect](p, now / 1000, dt);
        if (p.x < -30) p.x = w + 20; else if (p.x > w + 30) { p.x = -20; p.y = Math.random() * h * 0.8; }
        if (p.y < -30) p.y = h + 20; else if (p.y > h + 30) { p.y = -20; p.x = Math.random() * w; }
      }
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize); };
  }, [on, effect, color]);

  if (!on) return null;
  return (
    <canvas
      ref={ref}
      aria-hidden
      style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 5, mixBlendMode: isDark ? 'screen' : 'multiply' }}
    />
  );
}
