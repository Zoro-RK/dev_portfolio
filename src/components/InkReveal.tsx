import {
  useEffect,
  useRef,
  useState,
  type ElementType,
  type ReactNode,
} from 'react';

export function useRevealInView(ref: { current: HTMLElement | null }): boolean {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const node = ref.current;
    if (!node) return;

    const updateVisibility = () => {
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight;
      setVisible((prev) => {
        if (prev) {
          // Stay visible when scrolling down past elements to next sections;
          // only fade away when scrolling back up so elements exit below the viewport.
          return rect.top < vh;
        }
        return rect.top <= vh * 0.98;
      });
    };

    updateVisibility();

    const observer = new IntersectionObserver(
      () => {
        updateVisibility();
      },
      { threshold: [0, 0.05], rootMargin: '0px 0px 2% 0px' },
    );

    observer.observe(node);

    let rafId = 0;
    const onScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateVisibility();
      });
    };

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [ref]);

  return visible;
}

interface InkRevealProps {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  delayMs?: number;
  wipe?: boolean;
}

/**
 * Optical ink-wash text & block entrance inspired by fluid editorial typography:
 * combines upward settle, soft blur focus clarity, and optional vertical mask wipe.
 */
export function InkReveal({
  children,
  as: Tag = 'div',
  className = '',
  delayMs = 0,
  wipe = false,
}: InkRevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const visible = useRevealInView(ref);

  const revealClasses = [
    'ink-reveal',
    wipe ? 'ink-reveal--wipe' : '',
    visible ? 'is-in' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag
      ref={ref}
      className={revealClasses}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}

interface InkRuleProps {
  className?: string;
  delayMs?: number;
}

/**
 * Horizontal ink hairline stroke that draws left-to-right upon entering the viewport.
 */
export function InkRule({ className = '', delayMs = 0 }: InkRuleProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const visible = useRevealInView(ref);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`ink-rule ${visible ? 'is-in' : ''} ${className}`}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
    />
  );
}

interface LinkRollProps {
  label: string;
  className?: string;
}

/**
 * Dual-layer vertical rolling text span for tactile hover transitions.
 */
export function LinkRoll({ label, className = '' }: LinkRollProps) {
  return (
    <span className={`link-roll ${className}`}>
      <span>{label}</span>
      <span aria-hidden="true">{label}</span>
    </span>
  );
}
