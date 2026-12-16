import { useEffect, useRef } from 'react';
import type { ThemeMode } from '../data/studioData';
import {
  computeSectionPetalAlpha,
  createSakuraPetals,
  projectSakuraPoint3D,
  stepSakuraPetal,
  type SakuraPetalParticle,
} from '../utils/studioLogic';

export type SakuraSectionVariant = 'about' | 'craft' | 'contact';

interface FloatingSakuraPetalsProps {
  theme: ThemeMode;
  variant: SakuraSectionVariant;
}

const PETAL_COUNT = 7;

const VARIANT_SEED: Record<SakuraSectionVariant, number> = {
  about: 0,
  craft: 3,
  contact: 7,
};

// Palette stops matching ShrineScene's matte ink-painted sakura petals in Light and Dark themes
const LIGHT_TONES = [
  'rgba(217, 91, 60, 0.92)',
  'rgba(227, 134, 110, 0.92)',
  'rgba(236, 184, 168, 0.94)',
  'rgba(244, 224, 212, 0.95)',
] as const;

const DARK_TONES = [
  'rgba(242, 230, 203, 0.88)',
  'rgba(236, 218, 189, 0.88)',
  'rgba(230, 204, 175, 0.86)',
  'rgba(226, 190, 162, 0.86)',
] as const;

// Pre-sampled normalized polygon matching ShrineScene's createSakuraPetalGeometry() cubic bezier silhouette
function buildNormalizedPetalPolygon(): Array<{ x: number; y: number }> {
  const pts: Array<{ x: number; y: number }> = [];
  const cubic = (
    p0: [number, number],
    p1: [number, number],
    p2: [number, number],
    p3: [number, number],
    steps: number,
  ) => {
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      const x =
        mt * mt * mt * p0[0] +
        3 * mt * mt * t * p1[0] +
        3 * mt * t * t * p2[0] +
        t * t * t * p3[0];
      const y =
        mt * mt * mt * p0[1] +
        3 * mt * mt * t * p1[1] +
        3 * mt * t * t * p2[1] +
        t * t * t * p3[1];
      pts.push({ x, y });
    }
  };

  // Exact normalized coordinates from ShrineScene createSakuraPetalGeometry (Y flipped for canvas)
  const scale = 1 / 0.066;
  cubic(
    [0, 0.056 * scale],
    [0.052 * scale, 0.032 * scale],
    [0.062 * scale, -0.032 * scale],
    [0.02 * scale, -0.066 * scale],
    7,
  );
  pts.push({ x: 0, y: -0.044 * scale });
  cubic(
    [-0.02 * scale, -0.066 * scale],
    [-0.062 * scale, -0.032 * scale],
    [-0.052 * scale, 0.032 * scale],
    [0, 0.056 * scale],
    7,
  );
  return pts;
}

const NORMALIZED_PETAL_POINTS = buildNormalizedPetalPolygon();

function drawProjected3DPetal(
  ctx: CanvasRenderingContext2D,
  petal: SakuraPetalParticle,
  fill: string,
) {
  const halfSize = petal.size * 0.5;
  ctx.beginPath();
  for (let i = 0; i < NORMALIZED_PETAL_POINTS.length; i++) {
    const base = NORMALIZED_PETAL_POINTS[i];
    const p = projectSakuraPoint3D(
      base.x * halfSize,
      base.y * halfSize,
      petal.rotX,
      petal.rotY,
      petal.rotZ,
    );
    if (i === 0) {
      ctx.moveTo(petal.x + p.x, petal.y + p.y);
    } else {
      ctx.lineTo(petal.x + p.x, petal.y + p.y);
    }
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function FloatingSakuraPetals({
  theme,
  variant,
}: FloatingSakuraPetalsProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<ThemeMode>(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const seedOffset = VARIANT_SEED[variant];
    let width = Math.max(320, host.clientWidth || window.innerWidth);
    let height = Math.max(320, host.clientHeight || window.innerHeight);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let petals: SakuraPetalParticle[] = createSakuraPetals(
      PETAL_COUNT,
      width,
      height,
      seedOffset,
    );

    const resize = () => {
      const nextW = Math.max(320, host.clientWidth || window.innerWidth);
      const nextH = Math.max(320, host.clientHeight || window.innerHeight);
      const prevW = width;
      const prevH = height;
      width = nextW;
      height = nextH;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (prevW > 0 && prevH > 0 && (prevW !== width || prevH !== height)) {
        const sx = width / prevW;
        const sy = height / prevH;
        petals = petals.map((p) => ({
          ...p,
          x: Math.max(0, Math.min(width, p.x * sx)),
          y: Math.max(0, Math.min(height - 12, p.y * sy)),
        }));
      }
    };
    resize();

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const palette = themeRef.current === 'dark' ? DARK_TONES : LIGHT_TONES;

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        const alpha = computeSectionPetalAlpha(p.y, height, p.opacity);
        if (alpha <= 0.01) continue;
        const fill = palette[p.toneIndex % palette.length];
        ctx.save();
        ctx.globalAlpha = alpha;
        drawProjected3DPetal(ctx, p, fill);
        ctx.restore();
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (prefersReduced) {
        drawFrame();
      }
    });
    resizeObserver.observe(host);

    if (prefersReduced) {
      drawFrame();
      return () => {
        resizeObserver.disconnect();
      };
    }

    let isInView = true;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isInView = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0 },
    );
    intersectionObserver.observe(host);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsedSec = seedOffset * 1.3;
    let disposed = false;

    const tick = (now: number) => {
      if (disposed) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (isInView && document.visibilityState !== 'hidden') {
        elapsedSec += dt;
        petals = petals.map((p) => stepSakuraPetal(p, dt, elapsedSec, width, height));
        drawFrame();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    drawFrame();
    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      data-testid={`floating-sakura-petals-${variant}`}
      data-petal-count={PETAL_COUNT}
      aria-hidden="true"
      style={{ opacity: 'var(--sec-fade, 1)' }}
      className="pointer-events-none absolute inset-0 z-[5] h-full w-full will-change-[opacity]"
    />
  );
}
