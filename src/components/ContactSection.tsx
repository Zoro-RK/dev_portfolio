import { useState, type FormEvent } from 'react';
import { Check, Send } from 'lucide-react';
import type { ThemeMode } from '../data/studioData';
import { useSectionParallax } from '../hooks/useSectionParallax';
import {
  hasValidationErrors,
  validateInquiryForm,
  type InquiryFormValues,
  type InquiryValidationErrors,
} from '../utils/studioLogic';
import { FloatingSakuraPetals } from './FloatingSakuraPetals';
import { InkReveal, InkRule, LinkRoll } from './InkReveal';
import { SectionArtBackdrop } from './SectionArtBackdrop';

interface ContactSectionProps {
  theme: ThemeMode;
  onNavigate: (sectionId: string) => void;
}

const INITIAL_VALUES: InquiryFormValues = {
  name: '',
  email: '',
  brief: '',
};

export function ContactSection({ theme, onNavigate }: ContactSectionProps) {
  const [values, setValues] = useState<InquiryFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<InquiryValidationErrors>({});
  const [submittedRecord, setSubmittedRecord] = useState<InquiryFormValues | null>(null);
  const sectionRef = useSectionParallax<HTMLElement>();

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors = validateInquiryForm(values);
    setErrors(nextErrors);

    if (hasValidationErrors(nextErrors)) {
      return;
    }

    setSubmittedRecord({ ...values });
    setValues(INITIAL_VALUES);
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      data-testid="contact-section"
      className="relative overflow-hidden bg-[#E4E4E2] transition-colors duration-300 dark:bg-[#0F0D12]"
    >
      <div className="relative overflow-hidden pt-24 sm:pt-32">
        <SectionArtBackdrop variant="contact" theme={theme} />
        <FloatingSakuraPetals theme={theme} variant="contact" />
        <div
          className="relative z-10 mx-auto w-full max-w-[1800px] px-5 will-change-[transform,opacity] sm:px-8 md:pr-28 lg:px-10 lg:pr-28 xl:px-12 xl:pr-28"
          style={{
            opacity: 'var(--sec-fade, 1)',
            transform: 'translate3d(0, var(--sec-fade-y, 0px), 0)',
          }}
        >
        <div className="grid grid-cols-1 gap-16 pb-28 lg:grid-cols-12 lg:pb-32">
          {/* Commission Info Column */}
          <div className="flex flex-col justify-start gap-6 lg:col-span-5">
            <div>
              <InkReveal delayMs={40}>
                <p className="font-code text-xs tracking-[0.22em] text-[#B83224] dark:text-[#DF4636]">
                  05 / Start a Project
                </p>
              </InkReveal>
              <InkReveal delayMs={120} wipe>
                <h2 className="mt-3 font-mythical text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.15] text-[#0F0D0E] dark:text-[#DFB966]">
                  Build Your Next Platform
                </h2>
              </InkReveal>
              <InkReveal as="p" delayMs={200} className="mt-4 font-editorial text-base leading-relaxed text-[#0F0D0E]/82 dark:text-[#D6AE5A]/78">
                Share your operational requirements, timeline, and technical goals. Our
                engineering team responds directly within two business days.
              </InkReveal>
            </div>

            <div>
              <InkRule className="mb-5 h-[1px] w-full bg-[#0F0D0E]/16 dark:bg-[#D6AE5A]/18" delayMs={220} />
              <InkReveal delayMs={260} className="space-y-3 font-editorial text-sm text-[#0F0D0E]/82 dark:text-[#D6AE5A]/78">
                <div className="flex justify-between gap-4">
                  <span className="text-[#0F0D0E]/60 dark:text-[#D6AE5A]/55">Direct Contact</span>
                  <a
                    href="mailto:dev2111moi@gmail.com"
                    className="font-code text-[#0F0D0E] transition-colors duration-150 hover:text-[#DF4636] dark:text-[#DFB966] dark:hover:text-[#DF4636]"
                  >
                    dev2111moi@gmail.com
                  </a>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#0F0D0E]/60 dark:text-[#D6AE5A]/55">Delivery Model</span>
                  <span>Remote &amp; On-Site Deployment</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#0F0D0E]/60 dark:text-[#D6AE5A]/55">Availability</span>
                  <span>Open for Custom Software Builds</span>
                </div>
              </InkReveal>
            </div>
          </div>

          {/* Validated Inquiry Form Column */}
          <InkReveal
            delayMs={180}
            className="border border-[#0F0D0E]/14 bg-[#EFEFED] p-6 dark:border-[#D6AE5A]/20 dark:bg-[#141112]/94 sm:p-10 lg:col-span-7"
          >
            {submittedRecord ? (
              <div
                data-testid="inquiry-confirmation"
                role="status"
                aria-live="polite"
                className="flex flex-col items-start gap-6 py-6"
              >
                <div className="inline-flex h-12 w-12 items-center justify-center bg-[#DF4636] text-[#F5F5F3] dark:text-[#0F0D0E]">
                  <Check className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-mythical text-3xl text-[#0F0D0E] dark:text-[#DFB966]">
                    Inquiry Recorded
                  </h3>
                  <p className="mt-2 font-editorial text-base text-[#0F0D0E]/82 dark:text-[#D6AE5A]/82">
                    Thank you, {submittedRecord.name}. Your brief has been logged and a reply
                    will be sent to{' '}
                    <span className="font-code text-sm text-[#0F0D0E] dark:text-[#DFB966]">
                      {submittedRecord.email}
                    </span>
                    .
                  </p>
                </div>

                <div className="w-full border-t border-[#0F0D0E]/16 pt-4 font-editorial text-sm text-[#0F0D0E]/78 dark:border-[#D6AE5A]/18 dark:text-[#D6AE5A]/75">
                  <span className="block font-code text-xs text-[#B83224] dark:text-[#DF4636]">
                    Logged Brief
                  </span>
                  <p className="mt-1">{submittedRecord.brief}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setSubmittedRecord(null)}
                  className="cursor-pointer border border-[#0F0D0E]/28 px-5 py-2.5 font-editorial text-sm text-[#0F0D0E] transition-colors duration-150 hover:border-[#DF4636] hover:text-[#DF4636] dark:border-[#D6AE5A]/28 dark:text-[#DFB966]"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="inquiry-name"
                      className="mb-2 block font-editorial text-sm text-[#0F0D0E]/88 dark:text-[#DFB966]/88"
                    >
                      Your Name
                    </label>
                    <input
                      id="inquiry-name"
                      name="name"
                      type="text"
                      value={values.name}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, name: e.target.value }));
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      placeholder="Arjun Mehta"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'inquiry-name-error' : undefined}
                      className="w-full border border-[#0F0D0E]/18 bg-[#FFFFFF] px-4 py-3 font-editorial text-sm text-[#0F0D0E] placeholder:text-[#0F0D0E]/42 focus:border-[#DF4636] focus:outline-none dark:border-[#D6AE5A]/24 dark:bg-[#0F0D0E] dark:text-[#DFB966] dark:placeholder:text-[#D6AE5A]/38"
                    />
                    {errors.name && (
                      <p
                        id="inquiry-name-error"
                        role="alert"
                        className="mt-2 font-editorial text-xs text-[#B83224] dark:text-[#DF4636]"
                      >
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-email"
                      className="mb-2 block font-editorial text-sm text-[#0F0D0E]/88 dark:text-[#DFB966]/88"
                    >
                      Email Address
                    </label>
                    <input
                      id="inquiry-email"
                      name="email"
                      type="email"
                      value={values.email}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, email: e.target.value }));
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="arjun@company.com"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'inquiry-email-error' : undefined}
                      className="w-full border border-[#0F0D0E]/18 bg-[#FFFFFF] px-4 py-3 font-editorial text-sm text-[#0F0D0E] placeholder:text-[#0F0D0E]/42 focus:border-[#DF4636] focus:outline-none dark:border-[#D6AE5A]/24 dark:bg-[#0F0D0E] dark:text-[#DFB966] dark:placeholder:text-[#D6AE5A]/38"
                    />
                    {errors.email && (
                      <p
                        id="inquiry-email-error"
                        role="alert"
                        className="mt-2 font-editorial text-xs text-[#B83224] dark:text-[#DF4636]"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inquiry-brief"
                    className="mb-2 block font-editorial text-sm text-[#0F0D0E]/88 dark:text-[#DFB966]/88"
                  >
                    Project Brief
                  </label>
                  <textarea
                    id="inquiry-brief"
                    name="brief"
                    rows={4}
                    value={values.brief}
                    onChange={(e) => {
                      setValues((prev) => ({ ...prev, brief: e.target.value }));
                      if (errors.brief) setErrors((prev) => ({ ...prev, brief: undefined }));
                    }}
                    placeholder="Describe your system requirements, user roles, timeline, and key workflows..."
                    aria-invalid={Boolean(errors.brief)}
                    aria-describedby={errors.brief ? 'inquiry-brief-error' : undefined}
                    className="w-full border border-[#0F0D0E]/18 bg-[#FFFFFF] px-4 py-3 font-editorial text-sm text-[#0F0D0E] placeholder:text-[#0F0D0E]/42 focus:border-[#DF4636] focus:outline-none dark:border-[#D6AE5A]/24 dark:bg-[#0F0D0E] dark:text-[#DFB966] dark:placeholder:text-[#D6AE5A]/38"
                  />
                  {errors.brief && (
                    <p
                      id="inquiry-brief-error"
                      role="alert"
                      className="mt-2 font-editorial text-xs text-[#B83224] dark:text-[#DF4636]"
                    >
                      {errors.brief}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  data-cursor="magnetic"
                  className="link-roll-host inline-flex cursor-pointer items-center gap-3 whitespace-nowrap bg-[#DF4636] px-7 py-3.5 font-editorial text-sm font-semibold text-[#F5F5F3] transition-transform duration-150 hover:bg-[#C93627] active:scale-[0.98] dark:text-[#0F0D0E] dark:hover:bg-[#DF4636]/90"
                >
                  <LinkRoll label="Send Project Inquiry" />
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            )}
          </InkReveal>
        </div>
        </div>
      </div>

      {/* Full-Width Seigaiha Patterned Footer Band */}
      <div className="pattern-seigaiha-gold dark:pattern-seigaiha-dark relative z-10 border-t border-[#0F0D0E]/10 bg-[#DCDCD9] dark:border-[#D6AE5A]/18 dark:bg-[#0D0B0C]">
        <div className="mx-auto w-full max-w-[1800px] px-5 sm:px-8 md:pr-28 lg:px-10 lg:pr-28 xl:px-12 xl:pr-28">
          <footer className="flex flex-col items-start justify-between gap-6 py-12 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <span className="font-mythical text-xl tracking-[0.14em] text-[#0F0D0E] dark:text-[#DFB966]">
                MOIDEV
              </span>
              <span aria-hidden="true" className="text-[#0F0D0E]/40 dark:text-[#D6AE5A]/35">
                ·
              </span>
              <span className="font-editorial text-xs text-[#0F0D0E]/72 dark:text-[#D6AE5A]/65">
                Software &amp; Systems Engineering
              </span>
            </div>

            <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
              <a
                href="#sanctuary"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('sanctuary');
                }}
                className="link-roll-host font-editorial text-xs text-[#0F0D0E]/75 transition-colors hover:text-[#0F0D0E] dark:text-[#D6AE5A]/72 dark:hover:text-[#DFB966]"
              >
                <LinkRoll label="Sanctuary" />
              </a>
              <a
                href="#about"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('about');
                }}
                className="link-roll-host font-editorial text-xs text-[#0F0D0E]/75 transition-colors hover:text-[#0F0D0E] dark:text-[#D6AE5A]/72 dark:hover:text-[#DFB966]"
              >
                <LinkRoll label="About Us" />
              </a>
              <a
                href="#works"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('works');
                }}
                className="link-roll-host font-editorial text-xs text-[#0F0D0E]/75 transition-colors hover:text-[#0F0D0E] dark:text-[#D6AE5A]/72 dark:hover:text-[#DFB966]"
              >
                <LinkRoll label="Our Works" />
              </a>
              <a
                href="#craft"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('craft');
                }}
                className="link-roll-host font-editorial text-xs text-[#0F0D0E]/75 transition-colors hover:text-[#0F0D0E] dark:text-[#D6AE5A]/72 dark:hover:text-[#DFB966]"
              >
                <LinkRoll label="Craft" />
              </a>
            </nav>

            <p className="font-code text-xs text-[#0F0D0E]/65 dark:text-[#D6AE5A]/55">
              &copy; {new Date().getFullYear()} MOIDEV Studio
            </p>
          </footer>
        </div>
      </div>
    </section>
  );
}
