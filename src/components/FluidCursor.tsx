import { useEffect, useRef } from 'react';
import type { ThemeMode } from '../data/studioData';

interface FluidCursorProps {
  theme: ThemeMode;
}

interface TrailNode {
  x: number;
  y: number;
}

interface InkRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  vermilion: boolean;
}

const TRAIL_LENGTH = 16;

export function FluidCursor({ theme }: FluidCursorProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<ThemeMode>(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReducedMotion || isCoarsePointer) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const target = { x: width * 0.5, y: height * 0.5 };
    const pointer = { x: width * 0.5, y: height * 0.5 };
    const prevPointer = { x: width * 0.5, y: height * 0.5 };
    let isVisible = false;
    let isInteractiveHover = false;
    let ringRadius = 14;
    let targetRingRadius = 14;
    let lastRippleTime = 0;

    const nodes: TrailNode[] = Array.from({ length: TRAIL_LENGTH }, () => ({
      x: target.x,
      y: target.y,
    }));
    const ripples: InkRipple[] = [];

    const interactiveSelector = 'a, button, input, select, textarea, [data-cursor="magnetic"]';

    const handlePointerMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!isVisible) {
        isVisible = true;
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        for (const node of nodes) {
          node.x = e.clientX;
          node.y = e.clientY;
        }
      }

      const el = e.target;
      isInteractiveHover = Boolean(
        el instanceof Element && el.closest(interactiveSelector),
      );
      targetRingRadius = isInteractiveHover ? 28 : 14;

      const dx = target.x - prevPointer.x;
      const dy = target.y - prevPointer.y;
      const speed = Math.hypot(dx, dy);
      const now = performance.now();

      if (speed > 26 && now - lastRippleTime > 120) {
        lastRippleTime = now;
        ripples.push({
          x: target.x,
          y: target.y,
          radius: 8,
          maxRadius: Math.min(72, 26 + speed * 0.8),
          alpha: 0.42,
          vermilion: isInteractiveHover || ripples.length % 2 === 0,
        });
        if (ripples.length > 14) {
          ripples.shift();
        }
      }

      prevPointer.x = target.x;
      prevPointer.y = target.y;
    };

    const handlePointerDown = (e: PointerEvent) => {
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 10,
        maxRadius: 84,
        alpha: 0.65,
        vermilion: true,
      });
    };

    const handlePointerLeave = () => {
      isVisible = false;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    let rafId = 0;
    let active = true;

    const render = () => {
      if (!active) return;

      ctx.clearRect(0, 0, width, height);
      const isDark = themeRef.current === 'dark';
      const baseInkRgb = isDark ? '223, 185, 102' : '15, 13, 14';

      if (isVisible) {
        // Spring-damped head tracking
        pointer.x += (target.x - pointer.x) * 0.24;
        pointer.y += (target.y - pointer.y) * 0.24;
        ringRadius += (targetRingRadius - ringRadius) * 0.18;

        // Propagate fluid ink ribbon nodes
        nodes[0].x = pointer.x;
        nodes[0].y = pointer.y;
        for (let i = 1; i < nodes.length; i++) {
          const prev = nodes[i - 1];
          const curr = nodes[i];
          curr.x += (prev.x - curr.x) * 0.34;
          curr.y += (prev.y - curr.y) * 0.34;
        }

        // Draw fluid sumi-e tapered ink ribbon
        for (let i = 1; i < nodes.length; i++) {
          const p0 = nodes[i - 1];
          const p1 = nodes[i];
          const ratio = 1 - i / nodes.length;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = isInteractiveHover
            ? `rgba(223, 70, 54, ${ratio * 0.62})`
            : `rgba(${baseInkRgb}, ${ratio * 0.42})`;
          ctx.lineWidth = Math.max(1, ratio * (isInteractiveHover ? 11 : 6.5));
          ctx.lineCap = 'round';
          ctx.stroke();
        }

        // Outer fluid hover halo
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, ringRadius, 0, Math.PI * 2);
        ctx.strokeStyle = isInteractiveHover
          ? 'rgba(223, 70, 54, 0.88)'
          : `rgba(${baseInkRgb}, 0.52)`;
        ctx.lineWidth = isInteractiveHover ? 1.5 : 1;
        ctx.stroke();

        // Inner vermilion focal point
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, isInteractiveHover ? 3.5 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#DF4636';
        ctx.fill();
      }

      // Update & draw fluid ink ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += (r.maxRadius - r.radius) * 0.085;
        r.alpha *= 0.93;

        if (r.alpha < 0.015) {
          ripples.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = r.vermilion
          ? `rgba(223, 70, 54, ${r.alpha})`
          : `rgba(${baseInkRgb}, ${r.alpha * 0.7})`;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="fluid-cursor"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40"
    />
  );
}
