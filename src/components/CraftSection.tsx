import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import {
  CRAFT_CHAPTERS,
  STUDIO_TESTIMONIAL,
  type ThemeMode,
} from '../data/studioData';
import { useSectionParallax } from '../hooks/useSectionParallax';
import { FloatingSakuraPetals } from './FloatingSakuraPetals';
import { InkReveal, InkRule } from './InkReveal';
import { SectionArtBackdrop } from './SectionArtBackdrop';

interface CraftSectionProps {
  theme: ThemeMode;
}

export function CraftSection({ theme }: CraftSectionProps) {
  const [openChapterId, setOpenChapterId] = useState<string>(CRAFT_CHAPTERS[0].id);
  const sectionRef = useSectionParallax<HTMLElement>();

  return (
    <section
      ref={sectionRef}
      id="craft"
      data-testid="craft-section"
      className="relative overflow-hidden bg-[#E4E4E2] py-24 transition-colors duration-300 dark:bg-[#0F0D12] sm:py-32"
    >
      <SectionArtBackdrop variant="craft" theme={theme} />
      <FloatingSakuraPetals theme={theme} variant="craft" />
      <div
        className="relative z-10 mx-auto w-full max-w-[1800px] px-5 will-change-[transform,opacity] sm:px-8 md:pr-28 lg:px-10 lg:pr-28 xl:px-12 xl:pr-28"
        style={{
          opacity: 'var(--sec-fade, 1)',
          transform: 'translate3d(0, var(--sec-fade-y, 0px), 0)',
        }}
      >
        <div className="mb-14 space-y-3">
          <InkReveal delayMs={40}>
            <p className="font-code text-xs tracking-[0.22em] text-[#B83224] dark:text-[#DF4636]">
              04 / Craft &amp; Capabilities
            </p>
          </InkReveal>
          <InkReveal delayMs={120} wipe>
            <h2 className="font-mythical max-w-3xl text-[clamp(2rem,3.6vw,3.4rem)] leading-[1.15] text-[#0F0D0E] dark:text-[#DFB966]">
              Disciplined Engineering From Core to Interface
            </h2>
          </InkReveal>
        </div>

        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
          {/* Numbered Editorial Capability Chapters with hover focus dimming */}
          <div className="lg:col-span-7">
            <InkRule className="h-[1px] w-full bg-[#0F0D0E]/16 dark:bg-[#D6AE5A]/18" delayMs={140} />
            <div className="lg:[&:has(>[data-chapter-row]:hover)>[data-chapter-row]:not(:hover)]:opacity-50">
              {CRAFT_CHAPTERS.map((chapter, idx) => {
                const isOpen = openChapterId === chapter.id;
                return (
                  <div
                    key={chapter.id}
                    data-chapter-row
                    className="transition-opacity duration-300"
                  >
                    <InkReveal delayMs={160 + idx * 80}>
                      <div className="py-6">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() =>
                            setOpenChapterId((prev) => (prev === chapter.id ? '' : chapter.id))
                          }
                          className="flex w-full cursor-pointer items-start justify-between gap-6 text-left"
                        >
                          <div className="flex items-baseline gap-4">
                            <span className="font-code text-sm text-[#B83224] dark:text-[#DF4636]">
                              {chapter.number}
                            </span>
                            <div>
                              <h3 className="font-mythical text-xl text-[#0F0D0E] dark:text-[#DFB966] sm:text-2xl">
                                {chapter.title}
                              </h3>
                              <p className="mt-1.5 font-editorial text-sm text-[#0F0D0E]/75 dark:text-[#D6AE5A]/70">
                                {chapter.summary}
                              </p>
                            </div>
                          </div>

                          <span
                            aria-hidden="true"
                            className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[#0F0D0E]/22 text-[#0F0D0E]/82 transition-colors duration-150 dark:border-[#D6AE5A]/24 dark:text-[#DFB966]/82"
                          >
                            {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                          </span>
                        </button>

                        {isOpen && (
                          <div className="mt-5 pl-10 pr-4 transition-all duration-300">
                            <p className="font-editorial text-sm leading-relaxed text-[#0F0D0E]/84 dark:text-[#D6AE5A]/84 sm:text-base">
                              {chapter.details}
                            </p>
                            <p className="mt-4 font-code text-xs text-[#0F0D0E]/68 dark:text-[#D6AE5A]/62">
                              {chapter.deliverables.join(' · ')}
                            </p>
                          </div>
                        )}
                      </div>
                    </InkReveal>
                    <InkRule
                      className="h-[1px] w-full bg-[#0F0D0E]/16 dark:bg-[#D6AE5A]/18"
                      delayMs={200 + idx * 80}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Adjacent Attributable Testimonial Proof */}
          <InkReveal
            delayMs={240}
            className="pattern-seigaiha-gold dark:pattern-seigaiha-dark flex flex-col justify-between border border-[#0F0D0E]/14 bg-[#EFEFED] p-8 dark:border-[#D6AE5A]/22 dark:bg-[#151213] sm:p-10 lg:col-span-5"
          >
            <div>
              <p className="font-code text-xs tracking-[0.2em] text-[#B83224] dark:text-[#DF4636]">
                Client Endorsement
              </p>
              <blockquote className="mt-6 font-editorial text-lg leading-[1.8] text-[#0F0D0E] dark:text-[#DFB966] sm:text-xl">
                &ldquo;{STUDIO_TESTIMONIAL.quote}&rdquo;
              </blockquote>
            </div>

            <div className="mt-10 pt-6">
              <InkRule className="mb-6 h-[1px] w-full bg-[#0F0D0E]/16 dark:bg-[#D6AE5A]/18" delayMs={320} />
              <div className="font-mythical text-xl text-[#0F0D0E] dark:text-[#DFB966]">
                {STUDIO_TESTIMONIAL.author}
              </div>
              <div className="mt-1 font-editorial text-sm text-[#0F0D0E]/74 dark:text-[#D6AE5A]/70">
                {STUDIO_TESTIMONIAL.role} · {STUDIO_TESTIMONIAL.organization}
              </div>
            </div>
          </InkReveal>
        </div>
      </div>
    </section>
  );
}
