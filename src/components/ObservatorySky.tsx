import { useEffect, useRef } from 'react';
import type { Theme } from '../hooks/useTheme';

interface ObservatorySkyProps {
  theme: Theme;
  showStars?: boolean;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function renderStarField(canvas: HTMLCanvasElement, isDark: boolean) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const rand = mulberry32(4242);
  const count = width < 768 ? 75 : 135;
  const colorsDark = ['#F5F7FA', '#E1EEFF', '#FFF4E2', '#CFE6FF'];
  const colorsLight = ['#64748B', '#94A3B8'];

  for (let i = 0; i < count; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const mag = rand();
    const radius = mag > 0.965 ? 1.35 : mag > 0.86 ? 0.95 : 0.6;
    const baseAlpha = isDark
      ? mag > 0.965
        ? 0.5
        : mag > 0.86
          ? 0.3
          : 0.14 + rand() * 0.11
      : 0.07 + rand() * 0.07;

    const palette = isDark ? colorsDark : colorsLight;
    ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
    ctx.globalAlpha = baseAlpha;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function ObservatorySky({ theme, showStars = true }: ObservatorySkyProps) {
  const starFieldRef = useRef<HTMLCanvasElement>(null);
  const starLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = starFieldRef.current;
    if (!canvas) return;
    renderStarField(canvas, theme === 'dark');

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (starFieldRef.current) {
          renderStarField(starFieldRef.current, theme === 'dark');
        }
      }, 180);
    };

    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      window.clearTimeout(resizeTimer);
    };
  }, [theme]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;

    const update = () => {
      if (starLayerRef.current) {
        starLayerRef.current.style.transform = `translate3d(0, ${-window.scrollY * 0.035}px, 0)`;
      }
      rafId = 0;
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const isDark = theme === 'dark';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Distant understated starfield */}
      <div
        ref={starLayerRef}
        className="absolute inset-0 transition-opacity duration-500 will-change-transform"
        style={{
          transform: 'translate3d(0, 0, 0)',
          opacity: showStars ? 1 : 0,
        }}
      >
        <canvas ref={starFieldRef} className="block h-full w-full" />
      </div>

      {/* Subtle Apple-style deep obsidian atmospheric vignette */}
      <div
        className="absolute inset-0"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse 90% 80% at 50% 35%, transparent 38%, rgba(4, 6, 10, 0.72) 100%)'
            : 'radial-gradient(ellipse 90% 85% at 50% 40%, transparent 55%, rgba(226, 232, 240, 0.36) 100%)',
        }}
      />
    </div>
  );
}
