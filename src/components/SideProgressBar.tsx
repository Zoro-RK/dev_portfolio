import { useEffect, useRef } from 'react';
import { SECTION_WAYPOINTS, type ThemeMode } from '../data/studioData';
import { computeKatanaDrawState, stepKatanaScabbardSmooth } from '../utils/studioLogic';
import { VerticalArtisticKatana } from './ArtisticKatana';

interface SideProgressBarProps {
  progress: number;
  activeSection: string;
  theme: ThemeMode;
  visible?: boolean;
  onNavigate: (sectionId: string) => void;
}

const MAX_KATANA_DRAW_UNITS = 307;

const SHORT_LABELS: Record<string, string> = {
  sanctuary: 'Home',
  about: 'About',
  works: 'Works',
  craft: 'Craft',
  contact: 'Talk',
};

export function SideProgressBar({
  progress,
  activeSection,
  theme,
  visible = true,
  onNavigate,
}: SideProgressBarProps) {
  const katana = computeKatanaDrawState(progress, MAX_KATANA_DRAW_UNITS);
  const percentLabel = `${String(katana.percent).padStart(2, '0')}%`;
  const isDark = theme === 'dark';
  // Our Works uses a bright Kinpaku Gold surface even in Dark mode, so switch rail ink to obsidian there
  const useLightSurfaceInk = !isDark || activeSection === 'works';

  const scabbardRef = useRef<SVGGElement | null>(null);
  const hamonRef = useRef<SVGPathElement | null>(null);
  const currentOffsetRef = useRef<number>(katana.scabbardOffsetPx);
  const targetOffsetRef = useRef<number>(katana.scabbardOffsetPx);
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number | null>(null);

  targetOffsetRef.current = katana.scabbardOffsetPx;

  useEffect(() => {
    const applyVisuals = (offsetPx: number) => {
      if (scabbardRef.current) {
        scabbardRef.current.style.transform = `translate3d(0, ${offsetPx}px, 0)`;
      }
      if (hamonRef.current) {
        const ratio = Math.max(0, Math.min(1, offsetPx / MAX_KATANA_DRAW_UNITS));
        hamonRef.current.setAttribute('stroke-width', (1.25 + ratio * 0.9).toFixed(2));
        hamonRef.current.setAttribute('opacity', (0.58 + ratio * 0.42).toFixed(2));
      }
    };

    const tick = (now: number) => {
      const dt = lastTimeRef.current === null ? 0.016 : (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      const step = stepKatanaScabbardSmooth(
        currentOffsetRef.current,
        targetOffsetRef.current,
        dt,
        20,
      );
      currentOffsetRef.current = step.offsetPx;
      applyVisuals(step.offsetPx);

      if (!step.settled) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = 0;
        lastTimeRef.current = null;
      }
    };

    if (
      Math.abs(targetOffsetRef.current - currentOffsetRef.current) > 0.04 &&
      rafRef.current === 0
    ) {
      lastTimeRef.current = null;
      rafRef.current = window.requestAnimationFrame(tick);
    } else if (rafRef.current === 0) {
      applyVisuals(currentOffsetRef.current);
    }
  }, [katana.scabbardOffsetPx]);

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const textShadowClass = useLightSurfaceInk
    ? '[text-shadow:0_0_6px_rgba(228,228,226,0.98),0_1px_3px_rgba(228,228,226,0.95)]'
    : '[text-shadow:0_1px_6px_rgba(15,13,14,0.95)]';

  return (
    <aside
      aria-label="Page scroll progress and chapter navigation"
      data-testid="side-progress-bar"
      className={`fixed inset-y-0 right-0 z-30 flex flex-col items-end justify-between overflow-x-clip pb-1.5 pr-0 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        visible ? 'pointer-events-auto translate-x-0 opacity-100' : 'pointer-events-none translate-x-3 opacity-0'
      }`}
    >
      {/* Numeric scroll depth vertically centered within the h-16 header band to align with MOIDEV, toggle & music button */}
      <div className="flex h-16 shrink-0 items-center justify-end pr-2 sm:pr-2.5">
        <span
          data-testid="scroll-percent"
          className={`font-code text-[11px] font-semibold tracking-[0.1em] tabular-nums transition-colors duration-200 sm:text-xs ${textShadowClass} ${
            useLightSurfaceInk ? 'text-[#0F0D0E]' : 'text-[#DFB966]'
          }`}
        >
          {percentLabel}
        </span>
      </div>

      {/* Vertical Chapter Waypoints + Full-Height Side-Mounted Unsheathing Artistic Katana (~69% exposed) */}
      <div className="relative -mt-2 flex min-h-0 flex-1 items-stretch gap-0.5">
        {/* Vertical chapter markers tucked tightly alongside the full-height katana */}
        <nav
          aria-label="Chapter waypoints"
          className="hidden h-full flex-col items-center justify-between py-10 sm:flex"
        >
          {SECTION_WAYPOINTS.map((waypoint) => {
            const isActive = activeSection === waypoint.id;
            const shortLabel = SHORT_LABELS[waypoint.id] ?? waypoint.label;
            return (
              <button
                key={waypoint.id}
                type="button"
                onClick={() => onNavigate(waypoint.id)}
                aria-label={`Jump to ${waypoint.label}`}
                aria-current={isActive ? 'true' : undefined}
                className="group flex cursor-pointer items-center gap-1 px-0.5 py-1 transition-all duration-150"
              >
                <span
                  className={`font-code text-[10px] tracking-[0.18em] uppercase whitespace-nowrap transition-colors duration-200 [writing-mode:vertical-rl] ${textShadowClass} ${
                    isActive
                      ? useLightSurfaceInk
                        ? 'font-bold text-[#9F2417]'
                        : 'font-semibold text-[#DF4636]'
                      : useLightSurfaceInk
                        ? 'font-medium text-[#0F0D0E]/82 group-hover:text-[#0F0D0E]'
                        : 'text-[#DFB966]/78 group-hover:text-[#DFB966]'
                  }`}
                >
                  {shortLabel}
                </span>
                <span
                  aria-hidden="true"
                  className={`block w-[1.5px] transition-all duration-150 ${
                    isActive
                      ? useLightSurfaceInk
                        ? 'h-4 bg-[#9F2417]'
                        : 'h-4 bg-[#DF4636]'
                      : useLightSurfaceInk
                        ? 'h-2 bg-[#0F0D0E]/45 group-hover:h-3 group-hover:bg-[#0F0D0E]'
                        : 'h-2 bg-[#DFB966]/45 group-hover:h-3 group-hover:bg-[#DFB966]'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Full-Height Edge-Mounted Artistic Katana (~69% exposed along right edge like a scrollbar) */}
        <div
          role="progressbar"
          data-testid="katana-progress"
          aria-label="Reading progress katana"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={katana.percent}
          className="relative -mr-[26px] flex h-full w-[60px] items-center justify-center sm:-mr-[31px] sm:w-[68px] lg:-mr-[35px] lg:w-[76px]"
        >
          <VerticalArtisticKatana
            useLightSurfaceInk={useLightSurfaceInk}
            exposedBladeRatio={katana.exposedBladeRatio}
            scabbardOffsetPx={katana.scabbardOffsetPx}
            scabbardRef={scabbardRef}
            hamonRef={hamonRef}
            className={`h-full w-full overflow-visible ${
              useLightSurfaceInk
                ? '[filter:drop-shadow(0_1px_3px_rgba(15,13,14,0.24))]'
                : '[filter:drop-shadow(0_2px_6px_rgba(0,0,0,0.72))]'
            }`}
          />
        </div>
      </div>
    </aside>
  );
}
