import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { STUDIO_WORKS, type WorkProject } from '../data/studioData';
import {
  computeHorizontalScrollTrack,
  computeSectionScrollFactor,
  computeSectionVisibility,
} from '../utils/studioLogic';
import { InkReveal, InkRule, LinkRoll } from './InkReveal';

interface WorksSectionProps {
  onNavigate?: (sectionId: string) => void;
}

export function WorksSection({ onNavigate }: WorksSectionProps) {
  const [selectedWork, setSelectedWork] = useState<WorkProject | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [hasOverflow, setHasOverflow] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!selectedWork) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedWork(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedWork]);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const track = trackRef.current;
    if (!section || !stage || !track) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const resetHorizontal = () => {
      section.style.minHeight = '';
      section.style.setProperty('--sec-p', '0');
      section.style.setProperty('--works-p', '0');
      track.style.transform = '';
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = 'scaleX(0)';
      }
      setHasOverflow(false);
    };

    const updateLayoutAndScroll = () => {
      rafId = 0;
      const isDesktop = window.innerWidth >= 1024;

      // Always keep vertical section parallax and bidirectional fade smooth
      const sRect = section.getBoundingClientRect();
      const factor = computeSectionScrollFactor(sRect.top, sRect.height, window.innerHeight);
      section.style.setProperty('--sec-p', factor.toFixed(4));
      if (prefersReduced) {
        section.style.setProperty('--sec-fade', '1');
        section.style.setProperty('--sec-fade-y', '0px');
      } else {
        const visibility = computeSectionVisibility(sRect.top, sRect.height, window.innerHeight);
        section.style.setProperty('--sec-fade', visibility.opacity.toFixed(3));
        section.style.setProperty('--sec-fade-y', `${visibility.translateYPx}px`);
      }

      if (!isDesktop || prefersReduced) {
        resetHorizontal();
        return;
      }

      const stageWidth = stage.clientWidth;
      const trackWidth = track.scrollWidth;
      const overflowPx = Math.max(0, trackWidth - stageWidth);

      if (overflowPx <= 8) {
        resetHorizontal();
        return;
      }

      setHasOverflow(true);

      // Give sticky runway ~1:1 vertical-to-horizontal scroll distance
      const targetMinHeight = Math.round(window.innerHeight + overflowPx * 1.08);
      if (section.style.minHeight !== `${targetMinHeight}px`) {
        section.style.minHeight = `${targetMinHeight}px`;
      }

      const updatedRect = section.getBoundingClientRect();
      const { progress, translateXPx } = computeHorizontalScrollTrack(
        updatedRect.top,
        updatedRect.height,
        window.innerHeight,
        trackWidth,
        stageWidth,
      );

      track.style.transform = `translate3d(${translateXPx}px, 0, 0)`;
      section.style.setProperty('--works-p', progress.toFixed(4));
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.06, progress)})`;
      }
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateLayoutAndScroll);
      }
    };

    updateLayoutAndScroll();

    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(stage);
    resizeObserver.observe(track);

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="works"
      data-testid="works-section"
      className="relative overflow-x-clip border-y border-[#0F0D0E]/10 bg-[#DCDCD9] transition-colors duration-300 dark:border-transparent dark:bg-[#D4AD58]"
    >
      {/* Sticky Desktop Viewport Stage (normal flow on mobile) */}
      <div className="relative py-20 sm:py-24 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:overflow-hidden lg:py-0 lg:pt-16">
        {/* Scroll-linked crisp Seigaiha wave glide matching the footer lattice */}
        <div
          aria-hidden="true"
          style={{ opacity: 'var(--sec-fade, 1)' }}
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden will-change-[opacity]"
        >
          <div
            className="pattern-seigaiha-gold absolute -inset-x-24 -inset-y-16 will-change-transform"
            style={{
              transform:
                'translate3d(calc(var(--works-p, 0) * -72px), calc(var(--sec-p, 0) * 32px), 0)',
            }}
          />
        </div>

        <div
          className="relative z-10 mx-auto w-full max-w-[1800px] px-5 will-change-[transform,opacity] sm:px-8 md:pr-28 lg:px-10 lg:pr-28 xl:px-12 xl:pr-28"
          style={{
            opacity: 'var(--sec-fade, 1)',
            transform: 'translate3d(0, var(--sec-fade-y, 0px), 0)',
          }}
        >
          {/* Header */}
          <div className="mb-8 flex flex-col justify-between gap-6 lg:mb-10 lg:flex-row lg:items-end">
            <div className="space-y-2.5">
              <InkReveal delayMs={40}>
                <p className="font-code text-xs font-medium tracking-[0.22em] text-[#0F0D0E]/75">
                  03 / Our Works
                </p>
              </InkReveal>
              <InkReveal delayMs={120} wipe>
                <h2 className="font-mythical max-w-2xl text-[clamp(1.85rem,3.2vw,3.1rem)] leading-[1.12] text-[#0F0D0E]">
                  Selected Systems &amp; Platforms
                </h2>
              </InkReveal>
            </div>
          </div>

          {/* Horizontal Scroll Track Container */}
          <div ref={stageRef} className="w-full lg:overflow-visible">
            <div
              ref={trackRef}
              data-testid="works-grid"
              className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:flex lg:w-max lg:flex-row lg:flex-nowrap lg:gap-8 lg:will-change-transform"
            >
              {STUDIO_WORKS.map((work) => {
                const hasFailed = Boolean(failedImages[work.id]);

                const cardContent = (
                  <>
                    {/* Visual Plate */}
                    <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-[#D6AE5A]/16 bg-[#171415]">
                      {hasFailed ? (
                        <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                          <span className="font-mythical text-2xl text-[#DFB966]">
                            {work.title}
                          </span>
                          <span className="mt-2 font-editorial text-xs text-[#D6AE5A]/65">
                            {work.category}
                          </span>
                        </div>
                      ) : (
                        <img
                          src={work.image}
                          alt={work.imageAlt}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [work.id]: true }))
                          }
                          className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                        />
                      )}
                    </div>

                    {/* Clean Unboxed Metadata & Editorial Summary in Burnished Gold on Obsidian */}
                    <div className="flex flex-1 flex-col justify-between gap-5 p-6 sm:p-7">
                      <div>
                        <div className="mb-2.5 flex flex-wrap items-center gap-2 font-code text-xs text-[#D6AE5A]/68">
                          <span className="text-[#DF4636]">{work.index}</span>
                          <span aria-hidden="true">·</span>
                          <span>{work.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{work.client}</span>
                          <span aria-hidden="true">·</span>
                          <span>{work.year}</span>
                          {work.liveUrl && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#DF4636]">Live</span>
                            </>
                          )}
                        </div>

                        <div className="flex items-start justify-between gap-4">
                          <h3 className="font-mythical text-xl text-[#DFB966] transition-colors duration-200 group-hover:text-[#DF4636] sm:text-2xl">
                            {work.title}
                          </h3>
                          <ArrowUpRight
                            className="mt-1 h-5 w-5 shrink-0 text-[#D6AE5A]/65 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#DF4636]"
                            aria-hidden="true"
                          />
                        </div>

                        <p className="mt-2.5 line-clamp-2 font-editorial text-sm leading-relaxed text-[#D6AE5A]/78 sm:text-[15px]">
                          {work.summary}
                        </p>
                      </div>

                      <div>
                        <InkRule className="mb-3.5 h-[1px] w-full bg-[#D6AE5A]/16" delayMs={120} />
                        <div className="font-editorial text-xs text-[#DFB966] sm:text-sm">
                          <span className="text-[#DF4636]">Outcome: </span>
                          <span>{work.outcome}</span>
                        </div>
                      </div>
                    </div>
                  </>
                );

                return (
                  <article
                    key={work.id}
                    data-testid={`work-card-${work.id}`}
                    className="group flex flex-col border border-[#0F0D0E] bg-[#0F0D0E] transition-colors duration-200 hover:border-[#DF4636] lg:w-[clamp(420px,41vw,580px)] lg:shrink-0"
                  >
                    {work.liveUrl ? (
                      <a
                        href={work.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="magnetic"
                        aria-label={`Visit live site: ${work.title}`}
                        className="flex h-full w-full cursor-pointer flex-col text-left"
                      >
                        {cardContent}
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSelectedWork(work)}
                        data-cursor="magnetic"
                        aria-label={`Inspect case study: ${work.title}`}
                        className="flex h-full w-full cursor-pointer flex-col text-left"
                      >
                        {cardContent}
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          </div>

          {/* Minimal Scroll-Synced Horizontal Reel Hairline */}
          <div
            aria-hidden="true"
            className={`mt-7 hidden h-[2px] w-full overflow-hidden bg-[#0F0D0E]/16 transition-opacity duration-300 lg:block ${
              hasOverflow ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-[#0F0D0E] will-change-transform"
              style={{ transform: 'scaleX(0.06)' }}
            />
          </div>
        </div>
      </div>

      {/* Case Study Detail Modal */}
      {selectedWork && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          data-testid="work-detail-modal"
          data-lenis-prevent
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F0D0E]/82 p-4 backdrop-blur-[2px] dark:bg-[#0F0D0E]/92 sm:p-8"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedWork(null);
            }
          }}
        >
          <div className="pattern-seigaiha-gold dark:pattern-seigaiha-dark relative max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-[#0F0D0E]/20 bg-[#E4E4E2] p-6 dark:border-[#D6AE5A]/28 dark:bg-[#0F0D0E] sm:p-10">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="font-code text-xs text-[#0F0D0E]/70 dark:text-[#D6AE5A]/68">
                  <span className="text-[#B83224] dark:text-[#DF4636]">{selectedWork.index}</span> ·{' '}
                  {selectedWork.category} · {selectedWork.client} · {selectedWork.year}
                </p>
                <h3
                  id="case-study-title"
                  className="mt-2 font-mythical text-3xl text-[#0F0D0E] dark:text-[#DFB966] sm:text-4xl"
                >
                  {selectedWork.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedWork(null)}
                aria-label="Close case study details"
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-[#0F0D0E]/25 text-[#0F0D0E] transition-colors duration-150 hover:border-[#DF4636] hover:text-[#DF4636] dark:border-[#D6AE5A]/28 dark:text-[#DFB966]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mb-8 aspect-[16/9] w-full overflow-hidden border border-[#0F0D0E]/20 bg-[#0F0D0E] dark:border-[#D6AE5A]/18">
              <img
                src={selectedWork.image}
                alt={selectedWork.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
              <div>
                <h4 className="mb-2 font-code text-xs tracking-[0.18em] text-[#B83224] dark:text-[#DF4636]">
                  Challenge
                </h4>
                <p className="font-editorial text-sm leading-relaxed text-[#0F0D0E]/85 dark:text-[#D6AE5A]/82">
                  {selectedWork.challenge}
                </p>
              </div>
              <div>
                <h4 className="mb-2 font-code text-xs tracking-[0.18em] text-[#B83224] dark:text-[#DF4636]">
                  Engineering Solution
                </h4>
                <p className="font-editorial text-sm leading-relaxed text-[#0F0D0E]/85 dark:text-[#D6AE5A]/82">
                  {selectedWork.solution}
                </p>
              </div>
            </div>

            <div className="mt-8 border-t border-[#0F0D0E]/16 pt-6 dark:border-[#D6AE5A]/18">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <span className="block font-code text-xs text-[#0F0D0E]/65 dark:text-[#D6AE5A]/60">
                    Deliverables
                  </span>
                  <p className="mt-1 font-editorial text-sm text-[#0F0D0E]/88 dark:text-[#DFB966]/88">
                    {selectedWork.deliverables.join(' · ')}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {selectedWork.liveUrl && (
                    <a
                      href={selectedWork.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap border border-[#0F0D0E]/28 px-5 py-2.5 font-editorial text-sm font-semibold text-[#0F0D0E] transition-colors duration-150 hover:border-[#DF4636] hover:text-[#DF4636] dark:border-[#D6AE5A]/30 dark:text-[#DFB966] dark:hover:border-[#DF4636] dark:hover:text-[#DF4636]"
                    >
                      <span>Visit Live Site</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                  <a
                    href="#contact"
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedWork(null);
                      onNavigate?.('contact');
                    }}
                    className="link-roll-host inline-flex shrink-0 whitespace-nowrap bg-[#DF4636] px-5 py-2.5 font-editorial text-sm font-semibold text-[#F5F5F3] transition-colors duration-150 hover:bg-[#C93627] dark:text-[#0F0D0E] dark:hover:bg-[#DF4636]/90"
                  >
                    <LinkRoll label="Request a Similar System" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
