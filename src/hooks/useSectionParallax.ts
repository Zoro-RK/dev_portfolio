import { useEffect, useRef, type RefObject } from 'react';
import {
  computeSectionScrollFactor,
  computeSectionVisibility,
} from '../utils/studioLogic';

/**
 * Updates CSS custom properties `--sec-p` (in [-1, 1]), `--sec-fade` ([0, 1]),
 * and `--sec-fade-y` (`px`) on the returned element ref as it enters and leaves
 * the viewport on both downward and upward scroll without React re-renders.
 */
export function useSectionParallax<T extends HTMLElement = HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      el.style.setProperty('--sec-p', '0');
      el.style.setProperty('--sec-fade', '1');
      el.style.setProperty('--sec-fade-y', '0px');
      return;
    }

    let rafId = 0;

    const measure = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const factor = computeSectionScrollFactor(rect.top, rect.height, window.innerHeight);
      const visibility = computeSectionVisibility(rect.top, rect.height, window.innerHeight);
      el.style.setProperty('--sec-p', factor.toFixed(4));
      el.style.setProperty('--sec-fade', visibility.opacity.toFixed(3));
      el.style.setProperty('--sec-fade-y', `${visibility.translateYPx}px`);
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(measure);
      }
    };

    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return ref;
}
