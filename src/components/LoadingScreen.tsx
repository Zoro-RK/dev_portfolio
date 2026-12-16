import { useEffect, useRef, useState } from 'react';
import type { ThemeMode } from '../data/studioData';
import { computeIntroChoreography, type LoaderState } from '../utils/studioLogic';
import { HorizontalArtisticKatana } from './ArtisticKatana';

interface LoadingScreenProps {
  theme: ThemeMode;
  getIntroElapsedMs: () => number;
}

const INTRO_KATANA_MAX_DRAW_PX = 186;

export function LoadingScreen({
  theme,
  getIntroElapsedMs,
}: LoadingScreenProps) {
  const [state, setState] = useState<LoaderState>(() =>
    computeIntroChoreography(getIntroElapsedMs()).loader,
  );
  const mistRef = useRef<HTMLDivElement | null>(null);
  const chromeBottomRef = useRef<HTMLDivElement | null>(null);
  const subtitleRef = useRef<HTMLDivElement | null>(null);
  const scabbardRef = useRef<SVGGElement | null>(null);
  const hamonRef = useRef<SVGPathElement | null>(null);
  const lastPhaseRef = useRef<LoaderState['phase']>(state.phase);
  const lastPhraseRef = useRef<string>(state.currentPhrase);
  const lastPercentRef = useRef<number>(Math.round(state.progress * 100));
  const isDark = theme === 'dark';

  useEffect(() => {
    let rafId = 0;

    const syncFrame = () => {
      const elapsed = getIntroElapsedMs();
      const choreo = computeIntroChoreography(elapsed);
      const rawProgress = Math.max(0, Math.min(1, choreo.loader.progress));
      const nextPercent = Math.round(rawProgress * 100);

      if (
        choreo.loader.phase !== lastPhaseRef.current ||
        choreo.loader.currentPhrase !== lastPhraseRef.current ||
        nextPercent !== lastPercentRef.current
      ) {
        lastPhaseRef.current = choreo.loader.phase;
        lastPhraseRef.current = choreo.loader.currentPhrase;
        lastPercentRef.current = nextPercent;
        setState(choreo.loader);
      }

      if (mistRef.current) {
        mistRef.current.style.opacity = choreo.mistOpacity.toFixed(4);
      }
      if (chromeBottomRef.current) {
        chromeBottomRef.current.style.opacity = choreo.chromeOpacity.toFixed(4);
      }
      if (scabbardRef.current) {
        const offsetX = rawProgress * INTRO_KATANA_MAX_DRAW_PX;
        scabbardRef.current.style.transform = `translate3d(${offsetX.toFixed(2)}px, 0, 0)`;
      }
      if (hamonRef.current) {
        hamonRef.current.setAttribute('stroke-width', (1.15 + rawProgress * 0.85).toFixed(2));
        hamonRef.current.setAttribute('opacity', (0.55 + rawProgress * 0.45).toFixed(2));
      }
      if (subtitleRef.current) {
        const subOpacity =
          choreo.loader.phase === 'logo'
            ? choreo.brandOpacity
            : choreo.loader.phase === 'syncing'
              ? choreo.chromeOpacity
              : 0;
        subtitleRef.current.style.opacity = subOpacity.toFixed(4);
      }

      if (choreo.loader.phase !== 'complete') {
        rafId = window.requestAnimationFrame(syncFrame);
      }
    };

    syncFrame();
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [getIntroElapsedMs]);

  const isLogoPhase = state.phase === 'logo' || state.phase === 'syncing';
  const isSyncing = state.phase === 'syncing';
  const percent = Math.round(state.progress * 100);

  return (
    <div
      data-testid="loading-screen"
      data-phase={state.phase}
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-20 flex flex-col items-center justify-between overflow-hidden px-6 pb-8 pt-10 text-[#0F0D0E] dark:text-[#DFB966] ${
        isSyncing ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Unified atmospheric mist veil over HeroSection's single Sakura backdrop & 3D sanctuary */}
      <div
        ref={mistRef}
        aria-hidden="true"
        data-testid="loading-art-backdrop"
        className={`pointer-events-none absolute inset-0 z-0 transition-colors duration-500 will-change-[opacity] ${
          isDark
            ? 'bg-[radial-gradient(circle_at_50%_50%,rgba(15,13,18,0.72)_0%,rgba(15,13,18,0.92)_68%,rgba(15,13,18,0.98)_100%)]'
            : 'bg-[radial-gradient(circle_at_50%_50%,rgba(228,228,226,0.72)_0%,rgba(228,228,226,0.92)_68%,rgba(228,228,226,0.98)_100%)]'
        }`}
      />

      {/* Quiet top breathing spacer */}
      <div aria-hidden="true" className="h-4 shrink-0" />

      {/* Center coding phase UI & subtitle (actual MOIDEV wordmark renders once inside HeroSection at z-[25]) */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center">
        <div
          className={`flex flex-col items-center transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isLogoPhase
              ? 'pointer-events-none -translate-y-6 scale-95 opacity-0'
              : 'translate-y-0 scale-100 opacity-100'
          }`}
        >
          <p className="mb-3 font-editorial text-xs tracking-[0.2em] text-[#0F0D0E]/70 dark:text-[#D6AE5A]/70">
            Initializing Sanctuary
          </p>
          <div className="flex items-center gap-2 font-code text-xl text-[#0F0D0E] dark:text-[#DFB966] sm:text-3xl">
            <span className="text-[#DF4636]">&gt;</span>
            <span data-testid="loader-phrase">{state.currentPhrase}</span>
            <span
              aria-hidden="true"
              className="inline-block h-6 w-2 bg-[#DF4636] sm:h-8"
            />
          </div>
        </div>

        <span data-testid="loader-brand" className="sr-only">
          {isLogoPhase ? 'MOIDEV' : ''}
        </span>

        {/* Subtitle anchored strictly below the centered Hero MOIDEV position without shifting MOIDEV */}
        <div
          ref={subtitleRef}
          className="pointer-events-none fixed inset-x-0 top-1/2 z-10 flex justify-center pt-16 will-change-[opacity]"
        >
          <p
            className={`translate-y-12 font-editorial text-xs tracking-[0.26em] sm:text-sm ${
              isDark ? 'text-[#D6AE5A]/80' : 'text-[#0F0D0E]/80'
            }`}
          >
            Forged in Ink &amp; Code
          </p>
        </div>
      </div>

      {/* Bottom Horizontal Artistic Katana Loading Bar (unsheathes cleanly 0% -> 100%) */}
      <div
        ref={chromeBottomRef}
        role="progressbar"
        data-testid="intro-katana-progress"
        aria-label="Sanctuary loading katana"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="relative z-10 flex w-full max-w-lg flex-col items-center gap-1.5 will-change-[opacity]"
      >
        <HorizontalArtisticKatana
          useLightSurfaceInk={!isDark}
          progress={state.progress}
          scabbardRef={scabbardRef}
          hamonRef={hamonRef}
          className={`h-auto w-full max-w-[460px] overflow-visible ${
            !isDark
              ? '[filter:drop-shadow(0_2px_4px_rgba(15,13,14,0.18))]'
              : '[filter:drop-shadow(0_3px_8px_rgba(0,0,0,0.68))]'
          }`}
        />
        <span className="font-code text-[11px] tracking-[0.16em] tabular-nums text-[#0F0D0E]/75 dark:text-[#D6AE5A]/75">
          {percent}%
        </span>
      </div>
    </div>
  );
}
