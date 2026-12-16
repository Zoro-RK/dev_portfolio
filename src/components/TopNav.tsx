import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { ThemeMode } from '../data/studioData';
import { SanctuaryAudioEngine } from '../utils/sanctuaryAudio';
import { LinkRoll } from './InkReveal';

interface TopNavProps {
  activeSection?: string;
  theme: ThemeMode;
  visible?: boolean;
  onToggleTheme: (triggerEl?: HTMLElement | null) => void;
  onNavigate: (sectionId: string) => void;
}

export function TopNav({
  theme,
  visible = true,
  onToggleTheme,
  onNavigate,
}: TopNavProps) {
  const [musicPlaying, setMusicPlaying] = useState(false);
  const audioRef = useRef<SanctuaryAudioEngine | null>(null);
  const isDark = theme === 'dark';

  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  const handleToggleMusic = async () => {
    if (!audioRef.current) {
      audioRef.current = new SanctuaryAudioEngine();
    }
    const nextState = await audioRef.current.toggle();
    setMusicPlaying(nextState);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-30 bg-transparent transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        visible ? 'pointer-events-auto translate-y-0 opacity-100' : 'pointer-events-none -translate-y-2 opacity-0'
      }`}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1800px] items-center justify-between gap-6 pl-5 pr-14 sm:pl-8 sm:pr-16 lg:pl-10 lg:pr-16 xl:pl-12 xl:pr-16">
        {/* Left: Brand Wordmark */}
        <a
          href="#sanctuary"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('sanctuary');
          }}
          className="link-roll-host font-mythical shrink-0 whitespace-nowrap text-2xl tracking-[0.14em] text-[#0F0D12] drop-shadow-[0_1px_12px_rgba(228,228,226,0.85)] transition-colors duration-150 hover:text-[#DF4636] dark:text-[#E2C37E] dark:drop-shadow-[0_2px_14px_rgba(15,13,14,0.85)] dark:hover:text-[#DF4636]"
        >
          <LinkRoll label="MOIDEV" />
        </a>

        {/* Right: Celestial Eclipse Toggle + Theme Music Button */}
        <div className="flex shrink-0 items-center gap-3.5">
          <button
            type="button"
            role="switch"
            aria-checked={!isDark}
            data-testid="theme-switcher"
            onClick={(e) => onToggleTheme(e.currentTarget)}
            aria-label={isDark ? 'Switch to bright theme' : 'Switch to dark theme'}
            className="celestial-tg shrink-0"
          >
            <i
              aria-hidden="true"
              className="celestial-star"
              style={{ right: '10px', top: '9px' }}
            />
            <i
              aria-hidden="true"
              className="celestial-star"
              style={{ right: '19px', top: '19px', '--d': '0.7s' } as CSSProperties}
            />
            <i
              aria-hidden="true"
              className="celestial-star"
              style={{ right: '27px', top: '8px', '--d': '1.2s' } as CSSProperties}
            />
            <span aria-hidden="true" className="celestial-knob">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <defs>
                  <mask id="moidev-celestial-moon-mask">
                    <rect width="24" height="24" fill="#fff" />
                    <circle className="celestial-cut" cx="17" cy="8" r="7" />
                  </mask>
                </defs>
                <g mask="url(#moidev-celestial-moon-mask)">
                  <circle className="celestial-orb" cx="12" cy="12" r="8" />
                </g>
                <g className="celestial-rays">
                  <path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1" />
                </g>
              </svg>
            </span>
          </button>

          <button
            type="button"
            data-testid="theme-music-toggle"
            onClick={() => void handleToggleMusic()}
            aria-pressed={musicPlaying}
            aria-label={musicPlaying ? 'Pause theme music' : 'Play theme music'}
            title="Theme music"
            className="moi-music shrink-0"
          >
            <svg viewBox="-20 -20 40 40" aria-hidden="true">
              <defs>
                <path
                  id="moidev-music-petal"
                  d="M0-2C-7-5-10-13-4-17L0-14L4-17C10-13 7-5 0-2Z"
                />
              </defs>
              <g className="moi-petals">
                <use href="#moidev-music-petal" />
                <use href="#moidev-music-petal" transform="rotate(72)" />
                <use href="#moidev-music-petal" transform="rotate(144)" />
                <use href="#moidev-music-petal" transform="rotate(216)" />
                <use href="#moidev-music-petal" transform="rotate(288)" />
              </g>
              <circle r="3" fill="#DF4636" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
