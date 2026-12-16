import { useRef, useState } from 'react';
import {
  SECTION_ART_BACKDROPS,
  type BranchSectionVariant,
  type ThemeMode,
} from '../data/studioData';
import { useRevealInView } from './InkReveal';

export type SectionArtVariant = BranchSectionVariant;

interface SectionArtBackdropProps {
  variant: SectionArtVariant;
  theme: ThemeMode;
}

export function SectionArtBackdrop({ variant, theme }: SectionArtBackdropProps) {
  const isDark = theme === 'dark';
  const assets = SECTION_ART_BACKDROPS[variant];
  const [darkError, setDarkError] = useState(false);
  const [lightError, setLightError] = useState(false);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const revealed = useRevealInView(hostRef);

  const objectPosition = variant === 'contact' ? 'object-left-bottom' : 'object-right-top';
  const transformOrigin = variant === 'contact' ? 'left bottom' : 'right top';
  const spreadOriginClass =
    variant === 'contact' ? 'sakura-ink-spread--bottom-left' : 'sakura-ink-spread--top-right';

  let transformStyle = `translate3d(0, calc(var(--sec-p, 0) * 18px), 0) scale(1.04)`;
  if (variant === 'contact') {
    transformStyle = isDark
      ? `translate3d(0, calc(var(--sec-p, 0) * 14px), 0) scale(0.52)`
      : `translate3d(0, calc(4% + var(--sec-p, 0) * 12px), 0) scale(0.45)`;
  } else if (variant === 'about' && !isDark) {
    transformStyle = `translate3d(0, calc(-19% + var(--sec-p, 0) * 16px), 0) scale(0.76)`;
  }

  let containerMask = isDark
    ? '[mask-image:linear-gradient(to_bottom,transparent_0%,#000_6%,#000_92%,transparent_100%)]'
    : '';
  if (variant === 'contact') {
    containerMask =
      '[mask-image:radial-gradient(ellipse_30%_38%_at_10%_95%,#000_55%,transparent_94%)]';
  } else if (variant === 'about' && !isDark) {
    containerMask =
      '[mask-image:radial-gradient(ellipse_56%_44%_at_88%_18%,#000_58%,transparent_98%)]';
  }

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      data-testid={`section-art-${variant}`}
      style={{ opacity: 'var(--sec-fade, 1)' }}
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden will-change-[opacity] ${
        !isDark ? 'mix-blend-multiply' : ''
      } ${containerMask}`}
    >
      <div
        className={`absolute inset-0 sakura-ink-spread ${spreadOriginClass} ${
          revealed ? 'is-in' : ''
        }`}
      >
        <div
          className="absolute inset-0 h-full w-full will-change-transform"
          style={{
            transformOrigin,
            transform: transformStyle,
          }}
        >
          {!darkError && (
            <img
              src={assets.dark.src}
              alt={assets.dark.alt}
              referrerPolicy="no-referrer"
              onError={() => setDarkError(true)}
              className={`absolute inset-0 h-full w-full object-cover ${objectPosition} sepia-[0.28] saturate-[1.12] contrast-[1.06] brightness-[0.86] ${
                isDark ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}
          {!lightError && (
            <img
              src={assets.light.src}
              alt={assets.light.alt}
              referrerPolicy="no-referrer"
              onError={() => setLightError(true)}
              className={`absolute inset-0 h-full w-full object-cover ${objectPosition} brightness-[1.12] contrast-[1.08] saturate-[0.78] ${
                isDark ? 'opacity-0' : 'opacity-100'
              }`}
            />
          )}
        </div>
      </div>

      {/* Subtle gold tint in dark mode only; zero overlay glaze in bright mode for a seamless ground */}
      {isDark && (
        <div className="absolute inset-0 bg-[#D6AE5A]/6 mix-blend-color opacity-100" />
      )}
    </div>
  );
}
