import { useEffect, useRef } from 'react';
import { SAKURA_BACKDROPS, type ThemeMode } from '../data/studioData';
import { useSectionParallax } from '../hooks/useSectionParallax';
import { computeIntroChoreography, INTRO_TIMELINE } from '../utils/studioLogic';
import { ShrineScene } from './ShrineScene';

interface HeroSectionProps {
  getIntroElapsedMs: () => number;
  skipped: boolean;
  theme: ThemeMode;
}

export function HeroSection({
  getIntroElapsedMs,
  skipped,
  theme,
}: HeroSectionProps) {
  const isDark = theme === 'dark';
  const sectionRef = useSectionParallax<HTMLElement>();
  const bgZoomRef = useRef<HTMLDivElement | null>(null);
  const brandRef = useRef<HTMLHeadingElement | null>(null);

  // Single continuous GPU transform loop from loading -> reverse-drone reveal -> idle breath (zero CSS handoff pop)
  useEffect(() => {
    const bgEl = bgZoomRef.current;
    const brandEl = brandRef.current;
    const sectionEl = sectionRef.current;
    if (!bgEl || !brandEl || !sectionEl) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      bgEl.style.maskImage = 'none';
      bgEl.style.webkitMaskImage = 'none';
      bgEl.style.transform = 'scale3d(1.08, 1.08, 1)';
      brandEl.style.opacity = '1';
      brandEl.style.transform = 'translate3d(0, 8px, 0) scale(1)';
      brandEl.style.letterSpacing = '0.22em';
      return;
    }

    let rafId = 0;
    let isHeroVisible = true;
    let settledAtMs: number | null = skipped ? performance.now() : null;
    let maskCleared = skipped;

    if (skipped) {
      bgEl.style.maskImage = 'none';
      bgEl.style.webkitMaskImage = 'none';
      bgEl.style.transform = 'scale3d(1.08, 1.08, 1)';
      brandEl.style.opacity = '1';
      brandEl.style.transform = 'translate3d(0, 8px, 0) scale(1)';
      brandEl.style.letterSpacing = '0.22em';
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        isHeroVisible = entry.isIntersecting;
      },
      { threshold: 0.02 },
    );
    observer.observe(sectionEl);

    const step = (now: number) => {
      const elapsed = getIntroElapsedMs();
      const choreo = computeIntroChoreography(elapsed);

      if (!choreo.settled) {
        const s = choreo.bgScale.toFixed(4);
        bgEl.style.transform = `scale3d(${s}, ${s}, 1)`;

        if (choreo.irisActive) {
          const k = choreo.irisStopPercent;
          const irisFrac = Math.max(0, Math.min(1, (k - 28) / 112));
          const outerAlpha = (0.72 + 0.28 * irisFrac).toFixed(3);
          const mask = `radial-gradient(circle at 50% 50%, #000 ${k.toFixed(1)}%, rgba(0, 0, 0, ${outerAlpha}) ${(k + 35).toFixed(1)}%)`;
          bgEl.style.maskImage = mask;
          bgEl.style.webkitMaskImage = mask;
        } else if (!maskCleared) {
          bgEl.style.maskImage = 'none';
          bgEl.style.webkitMaskImage = 'none';
        }

        brandEl.style.opacity = choreo.brandOpacity.toFixed(4);
        brandEl.style.transform = `translate3d(0, 8px, 0) scale(${choreo.brandScale.toFixed(4)})`;
        brandEl.style.letterSpacing = '0.22em';
      } else {
        if (!maskCleared) {
          bgEl.style.maskImage = 'none';
          bgEl.style.webkitMaskImage = 'none';
          maskCleared = true;
        }

        if (settledAtMs === null) {
          settledAtMs = now;
          brandEl.style.opacity = '1';
          brandEl.style.transform = 'translate3d(0, 8px, 0) scale(1)';
          brandEl.style.letterSpacing = '0.22em';
        }

        if (isHeroVisible) {
          const idleElapsed = Math.max(0, now - settledAtMs);
          const phase = (idleElapsed / 16000) * Math.PI * 2;
          const breathScale = (1.08 + 0.015 * (1 - Math.cos(phase))).toFixed(4);
          bgEl.style.transform = `scale3d(${breathScale}, ${breathScale}, 1)`;
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    if (skipped) {
      // Ensure brand starts settled immediately while subtle breathing continues smoothly
      const initialChoreo = computeIntroChoreography(INTRO_TIMELINE.totalMs);
      bgEl.style.transform = `scale3d(${initialChoreo.bgScale.toFixed(4)}, ${initialChoreo.bgScale.toFixed(4)}, 1)`;
    }

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [getIntroElapsedMs, sectionRef, skipped]);

  return (
    <section
      ref={sectionRef}
      id="sanctuary"
      data-testid="hero-section"
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#E4E4E2] pt-16 transition-colors duration-300 dark:bg-[#0F0D12]"
    >
      {/* Single unified Sakura Image Backdrops driven frame-by-frame across loading + reverse-drone reveal */}
      <div
        aria-hidden="true"
        data-testid="sakura-backdrop-layer"
        className={`pointer-events-none absolute inset-0 z-0 overflow-hidden will-change-[transform,opacity] [mask-image:linear-gradient(to_bottom,#000_0%,#000_82%,transparent_100%)] ${
          !isDark ? 'mix-blend-multiply' : ''
        }`}
        style={{
          opacity: 'var(--sec-fade, 1)',
          transform: 'translate3d(0, calc(var(--sec-p, 0) * 32px), 0)',
        }}
      >
        <div
          ref={bgZoomRef}
          className="absolute inset-0 will-change-transform"
        >
          <img
            src={SAKURA_BACKDROPS.dark.src}
            alt={SAKURA_BACKDROPS.dark.alt}
            referrerPolicy="no-referrer"
            data-testid="sakura-backdrop-dark"
            className={`absolute inset-0 h-full w-full object-cover object-center sepia-[0.34] saturate-[1.15] contrast-[1.06] brightness-[0.82] transition-opacity duration-500 ${
              isDark ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <img
            src={SAKURA_BACKDROPS.light.src}
            alt={SAKURA_BACKDROPS.light.alt}
            referrerPolicy="no-referrer"
            data-testid="sakura-backdrop-light"
            className={`absolute inset-0 h-full w-full object-cover object-center brightness-[1.12] contrast-[1.08] saturate-[0.72] transition-opacity duration-500 ${
              isDark ? 'opacity-0' : 'opacity-100'
            }`}
          />
        </div>
        {/* Subtle antique gold mist in Dark only; zero glaze in Bright mode for seamless stone surface */}
        {isDark && (
          <div className="absolute inset-0 bg-[#D6AE5A]/8 mix-blend-color transition-opacity duration-500" />
        )}
      </div>

      {/* Transparent Three.js 3D Torii Sanctuary & Drifting Petals composited over Sakura image */}
      <div
        className="absolute inset-0 z-[2] will-change-[opacity]"
        style={{ opacity: 'var(--sec-fade, 1)' }}
      >
        <ShrineScene
          theme={theme}
          getIntroElapsedMs={getIntroElapsedMs}
          entranceInstant={skipped}
        />
      </div>

      {/* Single centered MOIDEV Wordmark at z-[25] glowing cleanly over LoadingScreen mist then gliding into the Torii arch center */}
      <div
        className="pointer-events-none relative z-[25] flex flex-col items-center justify-center px-6 text-center will-change-[transform,opacity]"
        style={{
          opacity: 'var(--sec-fade, 1)',
          transform: 'translate3d(0, calc(var(--sec-p, 0) * -22px + var(--sec-fade-y, 0px)), 0)',
        }}
      >
        <h1
          ref={brandRef}
          data-testid="hero-brand-title"
          className={`font-mythical select-none whitespace-nowrap text-[clamp(2.2rem,4.2vw,3.85rem)] will-change-[transform,opacity] ${
            isDark
              ? 'text-[#DFB966] drop-shadow-[0_6px_28px_rgba(15,13,14,0.96)]'
              : 'text-[#0F0D0E] drop-shadow-[0_2px_18px_rgba(228,228,226,0.92)]'
          }`}
        >
          MOIDEV
        </h1>
      </div>
    </section>
  );
}
