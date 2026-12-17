import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  STUDIO_METRICS,
  TEAM_MEMBERS,
  type ThemeMode,
} from '../data/studioData';
import { useSectionParallax } from '../hooks/useSectionParallax';
import { FloatingSakuraPetals } from './FloatingSakuraPetals';
import { InkReveal, InkRule } from './InkReveal';
import { SectionArtBackdrop } from './SectionArtBackdrop';

interface AboutSectionProps {
  theme: ThemeMode;
}

export function AboutSection({ theme }: AboutSectionProps) {
  const [avatarErrors, setAvatarErrors] = useState<Record<string, boolean>>({});
  const sectionRef = useSectionParallax<HTMLElement>();

  return (
    <section
      ref={sectionRef}
      id="about"
      data-testid="about-section"
      className="relative overflow-hidden bg-[#E4E4E2] py-24 transition-colors duration-300 dark:bg-[#0F0D12] sm:py-32"
    >
      <SectionArtBackdrop variant="about" theme={theme} />
      <FloatingSakuraPetals theme={theme} variant="about" />
      <div
        className="relative z-10 mx-auto w-full max-w-[1800px] px-5 will-change-[transform,opacity] sm:px-8 md:pr-28 lg:px-10 lg:pr-28 xl:px-12 xl:pr-28"
        style={{
          opacity: 'var(--sec-fade, 1)',
          transform: 'translate3d(0, var(--sec-fade-y, 0px), 0)',
        }}
      >
        {/* Chapter heading */}
        <div className="mb-14 flex flex-col gap-3">
          <InkReveal delayMs={40}>
            <p className="font-code text-xs tracking-[0.22em] text-[#B83224] dark:text-[#DF4636]">
              02 / About Us
            </p>
          </InkReveal>
          <InkReveal delayMs={120} wipe>
            <h2 className="font-mythical max-w-3xl text-[clamp(2rem,3.6vw,3.4rem)] leading-[1.15] text-[#0F0D0E] dark:text-[#DFB966]">
              Engineered Systems, Built for Real Operations
            </h2>
          </InkReveal>
        </div>

        {/* 2-Column Balanced Split: Editorial Manifesto + Studio Tenets */}
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Editorial Manifesto */}
          <div className="space-y-6 font-editorial text-base leading-[1.8] text-[#0F0D0E]/82 dark:text-[#D6AE5A]/82 sm:text-lg lg:col-span-7">
            <InkReveal as="p" delayMs={180}>
              MOIDEV is a collaborative software engineering studio focused on building
              dependable business platforms, high-throughput retail billing systems, and
              purpose-built web applications. We replace fragile spreadsheets and generic
              templates with tailored, production-ready software.
            </InkReveal>
            <InkReveal as="p" delayMs={260}>
              From modular ERP ledgers and Transport Management Systems to Placement CRMs,
              direct-to-consumer storefronts like VJ Home Foods, and collaborative learning
              spaces such as TNPSC Study Circle, every line of code is built for clarity,
              speed, and everyday reliability.
            </InkReveal>
          </div>

          {/* Clean hairline studio tenets */}
          <div className="lg:col-span-5">
            <InkRule className="h-[1px] w-full bg-[#0F0D0E]/16 dark:bg-[#D6AE5A]/18" delayMs={220} />
            <div className="divide-y divide-[#0F0D0E]/16 dark:divide-[#D6AE5A]/18">
              <InkReveal delayMs={280}>
                <div className="flex items-baseline justify-between gap-6 py-4">
                  <span className="font-mythical text-lg text-[#0F0D0E] dark:text-[#DFB966]">
                    Clarity — Purposeful Design
                  </span>
                  <span className="font-editorial text-sm text-[#0F0D0E]/70 dark:text-[#D6AE5A]/68">
                    Intuitive operational workflows
                  </span>
                </div>
              </InkReveal>
              <InkReveal delayMs={360}>
                <div className="flex items-baseline justify-between gap-6 py-4">
                  <span className="font-mythical text-lg text-[#0F0D0E] dark:text-[#DFB966]">
                    Precision — Full-Stack Craft
                  </span>
                  <span className="font-editorial text-sm text-[#0F0D0E]/70 dark:text-[#D6AE5A]/68">
                    Scalable ERP, POS &amp; CRM systems
                  </span>
                </div>
              </InkReveal>
              <InkReveal delayMs={440}>
                <div className="flex items-baseline justify-between gap-6 py-4">
                  <span className="font-mythical text-lg text-[#0F0D0E] dark:text-[#DFB966]">
                    Reliability — Production Rigor
                  </span>
                  <span className="font-editorial text-sm text-[#0F0D0E]/70 dark:text-[#D6AE5A]/68">
                    Fast, maintainable web architecture
                  </span>
                </div>
              </InkReveal>
            </div>
          </div>
        </div>

        {/* Full-Width Quantified Proof Strip Below Split */}
        <div className="mt-16">
          <InkRule className="mb-12 h-[1px] w-full bg-[#0F0D0E]/16 dark:bg-[#D6AE5A]/18" delayMs={160} />
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            {STUDIO_METRICS.map((metric, idx) => (
              <InkReveal key={metric.label} delayMs={200 + idx * 90} className="space-y-2">
                <div className="font-mythical text-4xl tracking-wide text-[#0F0D0E] tabular-nums dark:text-[#DFB966] sm:text-5xl">
                  {metric.value}
                </div>
                <div className="font-editorial text-sm font-semibold text-[#B83224] dark:text-[#DF4636]">
                  {metric.label}
                </div>
                <p className="font-editorial text-sm leading-relaxed text-[#0F0D0E]/72 dark:text-[#D6AE5A]/70">
                  {metric.context}
                </p>
              </InkReveal>
            ))}
          </div>
        </div>

        {/* Core Engineering Team Profiles */}
        <div className="mt-16">
          <InkRule className="mb-12 h-[1px] w-full bg-[#0F0D0E]/16 dark:bg-[#D6AE5A]/18" delayMs={160} />
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <InkReveal delayMs={80}>
                <p className="font-code text-xs tracking-[0.22em] text-[#B83224] dark:text-[#DF4636]">
                  Core Engineering Team
                </p>
              </InkReveal>
              <InkReveal delayMs={140}>
                <h3 className="mt-2 font-mythical text-2xl text-[#0F0D0E] dark:text-[#DFB966] sm:text-3xl">
                  The Engineers Behind MOIDEV
                </h3>
              </InkReveal>
            </div>
            <InkReveal delayMs={180}>
              <p className="font-editorial text-sm text-[#0F0D0E]/72 dark:text-[#D6AE5A]/70">
                Inspect our repositories and engineering profiles on GitHub
              </p>
            </InkReveal>
          </div>

          <div
            data-testid="team-profiles-grid"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {TEAM_MEMBERS.map((member, idx) => {
              const hasAvatarError = Boolean(avatarErrors[member.id]);
              return (
                <InkReveal key={member.id} delayMs={160 + idx * 70}>
                  <a
                    href={member.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="magnetic"
                    aria-label={`View ${member.name} GitHub profile`}
                    className="group flex h-full flex-col justify-between border border-[#0F0D0E]/16 bg-[#EFEFED] p-6 transition-colors duration-200 hover:border-[#DF4636] dark:border-[#D6AE5A]/20 dark:bg-[#141112]/90 dark:hover:border-[#DF4636]"
                  >
                    <div>
                      <div className="mb-5 flex items-center justify-between gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden border border-[#0F0D0E]/20 bg-[#0F0D0E] dark:border-[#D6AE5A]/28">
                          {hasAvatarError ? (
                            <span className="font-code text-sm font-semibold text-[#DFB966]">
                              {member.name.slice(0, 2).toUpperCase()}
                            </span>
                          ) : (
                            <img
                              src={member.avatarUrl}
                              alt={`${member.name} GitHub avatar`}
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setAvatarErrors((prev) => ({ ...prev, [member.id]: true }))
                              }
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        <ArrowUpRight
                          className="h-4 w-4 shrink-0 text-[#0F0D0E]/55 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#DF4636] dark:text-[#D6AE5A]/60"
                          aria-hidden="true"
                        />
                      </div>

                      <h4 className="font-mythical text-xl text-[#0F0D0E] transition-colors duration-150 group-hover:text-[#B83224] dark:text-[#DFB966] dark:group-hover:text-[#DF4636]">
                        {member.name}
                      </h4>
                      <p className="mt-1 font-code text-xs text-[#B83224] dark:text-[#DF4636]">
                        {member.role}
                      </p>
                      <p className="mt-3 font-editorial text-sm leading-relaxed text-[#0F0D0E]/78 dark:text-[#D6AE5A]/76">
                        {member.focus}
                      </p>
                    </div>

                    <div className="mt-5 border-t border-[#0F0D0E]/12 pt-3 font-code text-xs text-[#0F0D0E]/68 dark:border-[#D6AE5A]/16 dark:text-[#D6AE5A]/65">
                      {member.handle}
                    </div>
                  </a>
                </InkReveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
