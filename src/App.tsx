import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Lenis from 'lenis';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { CraftSection } from './components/CraftSection';
import { FluidCursor } from './components/FluidCursor';
import { HeroSection } from './components/HeroSection';
import { LoadingScreen } from './components/LoadingScreen';
import { SideProgressBar } from './components/SideProgressBar';
import { TopNav } from './components/TopNav';
import { WorksSection } from './components/WorksSection';
import { SECTION_WAYPOINTS, type ThemeMode } from './data/studioData';
import {
  computeIntroChoreography,
  computeScrollProgress,
  easeOutQuart,
  INTRO_TIMELINE,
  resolveActiveSectionId,
  resolveInitialTheme,
  toggleThemeMode,
} from './utils/studioLogic';

const THEME_STORAGE_KEY = 'moidev-theme';

function shouldAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return (
    params.get('autostart') === '1' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    return resolveInitialTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'dark';
  }
}

export default function App() {
  const autostart = shouldAutostart();
  const [introComplete, setIntroComplete] = useState<boolean>(autostart);
  const [introSkipped] = useState<boolean>(autostart);
  const [navVisible, setNavVisible] = useState<boolean>(autostart);
  const [landingSettled, setLandingSettled] = useState<boolean>(autostart);
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState<string>(SECTION_WAYPOINTS[0].id);

  const lenisRef = useRef<Lenis | null>(null);
  const introElapsedMsRef = useRef<number>(autostart ? INTRO_TIMELINE.totalMs : 0);
  const introCompleteRef = useRef<boolean>(autostart);
  const navVisibleRef = useRef<boolean>(autostart);
  const landingSettledRef = useRef<boolean>(autostart);

  const getIntroElapsedMs = useCallback(() => introElapsedMsRef.current, []);

  // Single master intro timeline driving LoadingScreen, HeroSection, ShrineScene, TopNav, and SideProgressBar in exact frame lockstep
  useEffect(() => {
    if (introSkipped || autostart) return undefined;

    let lastNow: number | null = null;
    let rafId = 0;

    const step = (now: number) => {
      if (lastNow === null) {
        lastNow = now;
      } else {
        // Clamp large initial shader-compile deltas so loading & sanctuary reveal stay locked without skipping
        const dt = Math.min(Math.max(now - lastNow, 0), 120);
        lastNow = now;
        introElapsedMsRef.current = Math.min(
          INTRO_TIMELINE.totalMs,
          introElapsedMsRef.current + dt,
        );
      }

      const choreo = computeIntroChoreography(introElapsedMsRef.current);

      if (choreo.loader.phase === 'complete' && !introCompleteRef.current) {
        introCompleteRef.current = true;
        setIntroComplete(true);
      }

      if (choreo.navVisible && !navVisibleRef.current) {
        navVisibleRef.current = true;
        setNavVisible(true);
      }

      if (choreo.settled && !landingSettledRef.current) {
        landingSettledRef.current = true;
        setLandingSettled(true);
      }

      if (!choreo.settled) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [autostart, introSkipped]);

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [theme]);

  const handleToggleTheme = useCallback(
    (triggerEl?: HTMLElement | null) => {
      const nextTheme = toggleThemeMode(theme);
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const docWithVT = document as Document & {
        startViewTransition?: (cb: () => void) => {
          ready: Promise<void>;
          finished: Promise<void>;
        };
      };

      if (typeof docWithVT.startViewTransition !== 'function' || prefersReduced) {
        setTheme(nextTheme);
        return;
      }

      const rect = triggerEl?.getBoundingClientRect();
      const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 180;
      const y = rect ? rect.top + rect.height / 2 : 32;
      const rad = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );

      const transition = docWithVT.startViewTransition(() => {
        flushSync(() => {
          setTheme(nextTheme);
        });
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${rad}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 800,
              easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
              pseudoElement: '::view-transition-new(root)',
            },
          );
        })
        .catch(() => {});
    },
    [theme],
  );

  const handleNavigate = useCallback((sectionId: string) => {
    if (!landingSettledRef.current) return;
    const el = document.getElementById(sectionId);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, {
        duration: 1.35,
        easing: easeOutQuart,
      });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setActiveSection(sectionId);
  }, []);

  useEffect(() => {
    const htmlEl = document.documentElement;
    const bodyEl = document.body;

    if (landingSettled) {
      htmlEl.style.overflow = '';
      bodyEl.style.overflow = '';
      bodyEl.style.touchAction = '';
      lenisRef.current?.start();
      return;
    }

    htmlEl.style.overflow = 'hidden';
    bodyEl.style.overflow = 'hidden';
    bodyEl.style.touchAction = 'none';
    window.scrollTo(0, 0);
    lenisRef.current?.scrollTo(0, { immediate: true });
    lenisRef.current?.stop();

    const preventWheelOrTouch = (e: Event) => {
      e.preventDefault();
    };

    const preventScrollKeys = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (e.code === 'Space' && target?.closest('button, a, input, textarea, select')) {
        return;
      }
      if (
        e.code === 'Space' ||
        e.code === 'PageDown' ||
        e.code === 'PageUp' ||
        e.code === 'ArrowDown' ||
        e.code === 'ArrowUp' ||
        e.code === 'Home' ||
        e.code === 'End'
      ) {
        e.preventDefault();
      }
    };

    const resetScroll = () => {
      if ((window.scrollY || htmlEl.scrollTop) !== 0) {
        window.scrollTo(0, 0);
      }
    };

    window.addEventListener('wheel', preventWheelOrTouch, { passive: false });
    window.addEventListener('touchmove', preventWheelOrTouch, { passive: false });
    window.addEventListener('keydown', preventScrollKeys);
    window.addEventListener('scroll', resetScroll, { passive: true });

    return () => {
      htmlEl.style.overflow = '';
      bodyEl.style.overflow = '';
      bodyEl.style.touchAction = '';
      window.removeEventListener('wheel', preventWheelOrTouch);
      window.removeEventListener('touchmove', preventWheelOrTouch);
      window.removeEventListener('keydown', preventScrollKeys);
      window.removeEventListener('scroll', resetScroll);
    };
  }, [landingSettled]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const updateScrollState = (explicitScrollTop?: number) => {
      const docEl = document.documentElement;
      const scrollTop =
        typeof explicitScrollTop === 'number' && Number.isFinite(explicitScrollTop)
          ? explicitScrollTop
          : window.scrollY || docEl.scrollTop;
      const progress = computeScrollProgress(
        scrollTop,
        docEl.scrollHeight,
        window.innerHeight,
      );
      setScrollProgress((prev) => (Math.abs(progress - prev) > 0.0001 ? progress : prev));

      const offsets = SECTION_WAYPOINTS.map((wp) => {
        const el = document.getElementById(wp.id);
        return {
          id: wp.id,
          top: el ? el.offsetTop : 0,
        };
      });

      const nextActive = resolveActiveSectionId(scrollTop, offsets, window.innerHeight);
      setActiveSection((prev) => (prev === nextActive ? prev : nextActive));
    };

    if (!prefersReduced) {
      const lenis = new Lenis({
        lerp: 0.085,
        smoothWheel: true,
        wheelMultiplier: 0.92,
        touchMultiplier: 1.35,
      });
      lenisRef.current = lenis;
      if (!landingSettledRef.current) {
        lenis.stop();
      }
      lenis.on('scroll', (instance: { scroll: number }) => {
        updateScrollState(instance.scroll);
      });

      const raf = (time: number) => {
        lenis.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };
      rafId = window.requestAnimationFrame(raf);
    }

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(() => {
          ticking = false;
          updateScrollState();
        });
      }
    };

    updateScrollState();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div
      data-app-state={introComplete ? 'ready' : 'loading'}
      data-scroll-locked={landingSettled ? 'false' : 'true'}
      data-theme={theme}
      className="relative min-h-screen bg-[#E4E4E2] text-[#0F0D0E] transition-colors duration-300 dark:bg-[#0F0D12] dark:text-[#DFB966]"
    >
      {!introComplete && (
        <LoadingScreen
          theme={theme}
          getIntroElapsedMs={getIntroElapsedMs}
        />
      )}

      <FluidCursor theme={theme} />

      <TopNav
        activeSection={activeSection}
        theme={theme}
        visible={navVisible}
        onToggleTheme={handleToggleTheme}
        onNavigate={handleNavigate}
      />

      <SideProgressBar
        progress={scrollProgress}
        activeSection={activeSection}
        theme={theme}
        visible={navVisible}
        onNavigate={handleNavigate}
      />

      <main>
        <HeroSection
          getIntroElapsedMs={getIntroElapsedMs}
          skipped={introSkipped}
          theme={theme}
        />
        <AboutSection theme={theme} />
        <WorksSection onNavigate={handleNavigate} />
        <CraftSection theme={theme} />
        <ContactSection theme={theme} onNavigate={handleNavigate} />
      </main>
    </div>
  );
}
