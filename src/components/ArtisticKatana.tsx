import type { Ref } from 'react';

export interface KatanaPalette {
  hiltFill: string;
  hiltUnderlay: string;
  hiltStroke: string;
  tsubaFill: string;
  tsubaStroke: string;
  goldAccent: string;
  bladePrimary: string;
  bladeShade: string;
  bladeOutline: string;
  sayaFill: string;
  sayaHighlight: string;
  sayaStroke: string;
  vermilion: string;
  railGuide: string;
}

export function getKatanaPalette(useLightSurfaceInk: boolean): KatanaPalette {
  return {
    hiltFill: '#120F11',
    hiltUnderlay: useLightSurfaceInk ? '#C73B2B' : '#DF4636',
    hiltStroke: useLightSurfaceInk ? 'rgba(15, 13, 14, 0.92)' : 'rgba(223, 185, 102, 0.85)',
    tsubaFill: useLightSurfaceInk ? '#181416' : '#1E1917',
    tsubaStroke: useLightSurfaceInk ? '#0F0D0E' : '#DFB966',
    goldAccent: useLightSurfaceInk ? '#C79B42' : '#E2C37E',
    bladePrimary: useLightSurfaceInk ? '#F5F5F3' : '#F2DDA4',
    bladeShade: useLightSurfaceInk ? '#B8B6AF' : '#B79144',
    bladeOutline: useLightSurfaceInk ? '#0F0D0E' : 'rgba(234, 208, 139, 0.96)',
    sayaFill: useLightSurfaceInk ? '#141112' : '#151213',
    sayaHighlight: useLightSurfaceInk ? '#2A2524' : '#26201D',
    sayaStroke: useLightSurfaceInk ? '#0F0D0E' : 'rgba(223, 185, 102, 0.82)',
    vermilion: '#DF4636',
    railGuide: useLightSurfaceInk ? 'rgba(15, 13, 14, 0.34)' : 'rgba(223, 185, 102, 0.34)',
  };
}

interface VerticalArtisticKatanaProps {
  useLightSurfaceInk: boolean;
  exposedBladeRatio: number;
  scabbardOffsetPx: number;
  scabbardRef?: Ref<SVGGElement>;
  hamonRef?: Ref<SVGPathElement>;
  className?: string;
}

/**
 * Hand-inked Sumi-e & Gold-Makie Artistic Vertical Katana for SideProgressBar.
 * Asymmetric details (sageo cord drape, sakura makie inlay, mokko tsuba crest, and
 * gunome hamon wave) sit on the left face so ~69% exposed from the right edge reveals
 * the full sculptural craft.
 */
export function VerticalArtisticKatana({
  useLightSurfaceInk,
  exposedBladeRatio,
  scabbardOffsetPx,
  scabbardRef,
  hamonRef,
  className = '',
}: VerticalArtisticKatanaProps) {
  const p = getKatanaPalette(useLightSurfaceInk);
  const gradId = 'art-katana-blade-v';
  const sayaGradId = 'art-katana-saya-v';
  const brushFilterId = 'sumi-brush-v';

  return (
    <svg
      viewBox="0 0 60 820"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <filter id={brushFilterId} x="-15%" y="-2%" width="130%" height="104%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.06 0.14"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="0.85"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={p.bladePrimary} />
          <stop offset="48%" stopColor={p.bladePrimary} />
          <stop offset="56%" stopColor={p.bladeShade} />
          <stop offset="100%" stopColor={p.bladeShade} />
        </linearGradient>

        <linearGradient id={sayaGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={p.sayaFill} />
          <stop offset="32%" stopColor={p.sayaHighlight} />
          <stop offset="100%" stopColor={p.sayaFill} />
        </linearGradient>
      </defs>

      {/* Hand-brushed sumi-ink vertical guide stroke + vermilion hanko drop */}
      <path
        d="M29.8 148 Q28.6 320 29.6 495 T29.3 802"
        stroke={p.railGuide}
        strokeWidth="1.4"
        strokeDasharray="4 4.5"
        strokeLinecap="round"
        filter={`url(#${brushFilterId})`}
      />
      <circle cx="29.3" cy="811.5" r="2.6" fill={p.vermilion} opacity="0.9" />

      {/* STATIONARY ARTISTIC BLADE (Nagasa) with natural Sori curve & billowing Gunome Hamon */}
      <g data-testid="katana-blade" filter={`url(#${brushFilterId})`}>
        {/* Blade body with graceful inward curvature and crisp kissaki tip */}
        <path
          d="M25.2 160 L34.6 160 C35.9 266 34.4 374 30.8 468 L28.4 492 L22.9 472 C24.6 376 25.7 268 25.2 160 Z"
          fill={`url(#${gradId})`}
          stroke={p.bladeOutline}
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        {/* Shinogi ridge line & Bo-hi fuller groove */}
        <path
          d="M30.2 161 C31.1 268 29.9 374 28.0 474"
          stroke={useLightSurfaceInk ? 'rgba(15, 13, 14, 0.42)' : 'rgba(15, 13, 14, 0.56)'}
          strokeWidth="0.95"
        />
        <path
          d="M32.1 168 C32.8 250 32.1 334 30.2 418"
          stroke={useLightSurfaceInk ? 'rgba(15, 13, 14, 0.2)' : 'rgba(15, 13, 14, 0.34)'}
          strokeWidth="0.7"
          strokeLinecap="round"
        />
        {/* Yokote bevel transition line before tip */}
        <path d="M23.5 466 L29.7 468" stroke={p.bladeOutline} strokeWidth="0.85" />
        {/* Billowing Midare / Gunome temper hamon wave gleaming in Shu Vermilion */}
        <path
          ref={hamonRef}
          d="M26.0 165 Q28.2 180 25.7 195 Q28.2 210 25.5 225 Q28.1 240 25.3 255 Q27.9 270 25.0 285 Q27.7 300 24.7 315 Q27.5 330 24.4 345 Q27.1 360 24.0 375 Q26.7 390 23.7 405 Q26.3 420 23.4 435 Q25.8 450 23.4 468 L28.1 488"
          stroke={p.vermilion}
          strokeWidth={1.25 + exposedBladeRatio * 0.9}
          strokeLinecap="round"
          opacity={0.58 + exposedBladeRatio * 0.42}
          fill="none"
        />
        {/* Engraved brass/vermilion Habaki blade collar */}
        <path
          d="M23.8 145 L36.0 145 L36.4 161 L23.5 161 Z"
          fill={p.vermilion}
          stroke={p.bladeOutline}
          strokeWidth="1.0"
        />
        <line x1="25" y1="150" x2="35" y2="150" stroke={p.goldAccent} strokeWidth="0.7" opacity="0.85" />
      </g>

      {/* SLIDING ARTISTIC SCABBARD (Saya) — Kuro-Urushi lacquer with gold Sakura Makie & ink-brushed Sageo */}
      <g
        ref={scabbardRef}
        data-testid="katana-scabbard"
        data-offset={scabbardOffsetPx}
        style={{ willChange: 'transform' }}
        filter={`url(#${brushFilterId})`}
      >
        {/* Tapered curved lacquer Saya body */}
        <path
          d="M21.4 147 L37.6 147 C39.1 260 37.3 376 33.4 486 C32.8 493.5 30.2 497 27.6 497 C24.4 497 21.8 493.2 21.0 486.5 C22.5 376 23.1 260 21.4 147 Z"
          fill={`url(#${sayaGradId})`}
          stroke={p.sayaStroke}
          strokeWidth="1.45"
        />
        {/* Subtle gold/charcoal brush highlight along left lacquer belly */}
        <path
          d="M24.2 162 C25.2 256 24.8 360 23.6 472"
          stroke={p.goldAccent}
          strokeWidth="0.7"
          strokeOpacity="0.32"
          strokeLinecap="round"
        />
        {/* Koiguchi carved scabbard mouth */}
        <path
          d="M20.6 146.5 L38.4 146.5 L38.0 156 L21.0 156 Z"
          fill={p.vermilion}
          stroke={p.sayaStroke}
          strokeWidth="1.0"
        />
        <line x1="21.5" y1="151" x2="37.5" y2="151" stroke={p.goldAccent} strokeWidth="0.75" opacity="0.9" />

        {/* Kurikata horn cord cleat & braided Sageo silk tassel cascading down left side */}
        <rect x="20.4" y="203" width="17.2" height="4.8" rx="1" fill={p.vermilion} />
        <rect x="20.5" y="212" width="17.0" height="4.8" rx="1" fill={p.vermilion} />
        <rect x="20.6" y="221" width="16.8" height="4.8" rx="1" fill={p.vermilion} />
        <path
          d="M20.5 212 C11.5 216 9.5 234 16.8 247 C19.8 252.5 18.2 262 14.8 273 C13.2 278.5 15.6 286 14.5 292"
          stroke={p.vermilion}
          strokeWidth="2.15"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M20.5 220 C14.5 225 13.8 238 18.5 249 C20.6 254 20.8 263 18.6 274"
          stroke={p.goldAccent}
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.82"
          fill="none"
        />

        {/* Delicate Gold-Makie Sakura Blossoms inlaid on the left lacquer face */}
        <g transform="translate(26.5, 314) scale(0.85)" opacity="0.9">
          <circle cx="0" cy="-3.4" r="1.7" fill={p.goldAccent} />
          <circle cx="3.2" cy="-1.1" r="1.7" fill={p.goldAccent} />
          <circle cx="2.0" cy="2.7" r="1.7" fill={p.goldAccent} />
          <circle cx="-2.0" cy="2.7" r="1.7" fill={p.goldAccent} />
          <circle cx="-3.2" cy="-1.1" r="1.7" fill={p.goldAccent} />
          <circle cx="0" cy="0" r="1.35" fill={p.vermilion} />
        </g>
        <g transform="translate(25.8, 376) scale(0.68)" opacity="0.82">
          <circle cx="0" cy="-3.4" r="1.7" fill={p.goldAccent} />
          <circle cx="3.2" cy="-1.1" r="1.7" fill={p.goldAccent} />
          <circle cx="2.0" cy="2.7" r="1.7" fill={p.goldAccent} />
          <circle cx="-2.0" cy="2.7" r="1.7" fill={p.goldAccent} />
          <circle cx="-3.2" cy="-1.1" r="1.7" fill={p.goldAccent} />
          <circle cx="0" cy="0" r="1.35" fill={p.vermilion} />
        </g>

        {/* Sculpted Kojiri scabbard end-cap with gold rim */}
        <path
          d="M21.2 480 L33.6 480 L33.0 490.5 C32.3 494.8 30.1 497 27.6 497 C24.6 497 22.2 494.6 21.6 490 Z"
          fill={p.vermilion}
          stroke={p.sayaStroke}
          strokeWidth="0.9"
        />
        <line x1="21.5" y1="480.5" x2="33.4" y2="480.5" stroke={p.goldAccent} strokeWidth="0.9" />
      </g>

      {/* FIXED ARTISTIC HILT (Tsuka) & MOKKO SAKURA GUARD (Tsuba) */}
      <g data-testid="katana-hilt" filter={`url(#${brushFilterId})`}>
        {/* Rounded Kabuto-gane / Kashira pommel cap */}
        <path
          d="M24.2 5.5 C24.2 3.2 36.2 3.2 36.2 5.5 L36.6 14 L23.8 14 Z"
          fill={p.tsubaFill}
          stroke={p.hiltStroke}
          strokeWidth="1.3"
        />
        <line x1="24.5" y1="12.5" x2="35.9" y2="12.5" stroke={p.goldAccent} strokeWidth="0.8" />

        {/* Hilt core showing vermilion silk & ivory samegawa texture */}
        <path
          d="M24.2 14 L36.2 14 C36.6 52 36.4 90 36.0 126 L24.4 126 C24.0 90 23.8 52 24.2 14 Z"
          fill={p.hiltUnderlay}
          stroke={p.hiltStroke}
          strokeWidth="1.25"
        />

        {/* Traditional braided Sumi-ink Tsuka-ito diamond cord wraps */}
        {[14, 25.2, 36.4, 47.6, 58.8, 70, 81.2, 92.4, 103.6, 114.8].map((yPos) => (
          <path
            key={yPos}
            d={`M24.2 ${yPos} L30.2 ${yPos + 5.6} L36.2 ${yPos} L36.2 ${yPos + 11.2} L30.2 ${yPos + 5.6} L24.2 ${yPos + 11.2} Z`}
            fill={p.hiltFill}
            stroke={p.goldAccent}
            strokeOpacity="0.45"
            strokeWidth="0.58"
          />
        ))}

        {/* Sculpted antique-gold Menuki ornament nestled on the exposed grip */}
        <path
          d="M26.5 64 Q29.5 62 29.0 67 Q28.2 72 25.8 70 Z"
          fill={p.goldAccent}
          opacity="0.9"
        />

        {/* Fuchi collar engraved in gold above Tsuba */}
        <path
          d="M23.4 126 L36.8 126 L37.0 135 L23.2 135 Z"
          fill={p.tsubaFill}
          stroke={p.hiltStroke}
          strokeWidth="1.2"
        />
        <line x1="23.8" y1="129.5" x2="36.4" y2="129.5" stroke={p.goldAccent} strokeWidth="0.8" />

        {/* Ornate Edo Mokko-Gata Carved Tsuba (Guard) with beveled lobes & gold rim */}
        <path
          d="M9.5 137.5 C12 134 20 134.8 30 134.8 C40 134.8 48 134 50.5 137.5 C52 139.8 52 142.2 50.5 144.2 C48 147.2 40 146.4 30 146.4 C20 146.4 12 147.2 9.5 144.2 C8 142.2 8 139.8 9.5 137.5 Z"
          fill={p.tsubaFill}
          stroke={p.tsubaStroke}
          strokeWidth="1.55"
        />
        <path
          d="M12.5 139 C16 137.2 23 137.5 30 137.5 C37 137.5 44 137.2 47.5 139"
          stroke={p.goldAccent}
          strokeWidth="0.85"
          strokeLinecap="round"
          opacity="0.85"
        />
        {/* Tsuba pierced sukashi crests & central vermilion lacquer seppa */}
        <circle cx="15.8" cy="140.6" r="1.45" fill={p.vermilion} />
        <rect x="23.5" y="138.9" width="13" height="3.4" rx="1.2" fill={p.vermilion} />
      </g>
    </svg>
  );
}

interface HorizontalArtisticKatanaProps {
  useLightSurfaceInk: boolean;
  progress: number;
  scabbardRef?: Ref<SVGGElement>;
  hamonRef?: Ref<SVGPathElement>;
  className?: string;
}

/**
 * Horizontal Artistic Katana Loading Bar for the intro LoadingScreen.
 * Unsheathes smoothly from left to right (0% -> 100%) matching the sumi-e & gold-makie
 * brush artistry of the background artwork.
 */
export function HorizontalArtisticKatana({
  useLightSurfaceInk,
  progress,
  scabbardRef,
  hamonRef,
  className = '',
}: HorizontalArtisticKatanaProps) {
  const p = getKatanaPalette(useLightSurfaceInk);
  const clamped = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;
  const maxDrawUnits = 186;
  const offsetPx = clamped * maxDrawUnits;
  const gradId = 'art-katana-blade-h';
  const sayaGradId = 'art-katana-saya-h';
  const brushFilterId = 'sumi-brush-h';

  return (
    <svg
      viewBox="0 0 540 72"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <filter id={brushFilterId} x="-2%" y="-15%" width="104%" height="130%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.14 0.06"
            numOctaves="2"
            seed="11"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="0.8"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={p.bladeShade} />
          <stop offset="46%" stopColor={p.bladeShade} />
          <stop offset="52%" stopColor={p.bladePrimary} />
          <stop offset="100%" stopColor={p.bladePrimary} />
        </linearGradient>

        <linearGradient id={sayaGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={p.sayaFill} />
          <stop offset="65%" stopColor={p.sayaHighlight} />
          <stop offset="100%" stopColor={p.sayaFill} />
        </linearGradient>
      </defs>

      {/* Sumi-e ink brush travel track leading to final unsheathed point */}
      <path
        d="M124 31 Q260 32.5 395 31.2 T524 30.8"
        stroke={p.railGuide}
        strokeWidth="1.4"
        strokeDasharray="4 4.5"
        strokeLinecap="round"
        filter={`url(#${brushFilterId})`}
      />
      <circle cx="531" cy="30.8" r="2.4" fill={p.vermilion} opacity="0.88" />

      {/* STATIONARY HORIZONTAL BLADE (Nagasa) revealed cleanly as Saya glides right */}
      <g data-testid="intro-katana-blade" filter={`url(#${brushFilterId})`}>
        <path
          d="M126 25.5 L126 35.5 C212 36.8 292 35.2 332 32.0 L348 28.8 L334 24.4 C290 25.4 210 26.2 126 25.5 Z"
          fill={`url(#${gradId})`}
          stroke={p.bladeOutline}
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        {/* Shinogi ridge */}
        <path
          d="M127 30.2 C212 31.0 290 29.8 336 28.2"
          stroke={useLightSurfaceInk ? 'rgba(15, 13, 14, 0.42)' : 'rgba(15, 13, 14, 0.56)'}
          strokeWidth="0.9"
        />
        {/* Billowing Gunome Hamon temper wave in Shu Vermilion */}
        <path
          ref={hamonRef}
          d="M132 26.8 Q144 29.0 156 26.5 Q168 29.0 180 26.3 Q192 28.8 204 26.1 Q216 28.6 228 25.8 Q240 28.4 252 25.6 Q264 28.2 276 25.3 Q288 27.9 300 25.0 Q312 27.4 324 24.8 L344 28.2"
          stroke={p.vermilion}
          strokeWidth={1.15 + clamped * 0.85}
          strokeLinecap="round"
          opacity={0.55 + clamped * 0.45}
          fill="none"
        />
        {/* Engraved Habaki blade collar */}
        <path
          d="M114 24.2 L127 24.0 L127 36.8 L114 36.6 Z"
          fill={p.vermilion}
          stroke={p.bladeOutline}
          strokeWidth="1.0"
        />
        <line x1="119" y1="25" x2="119" y2="35.8" stroke={p.goldAccent} strokeWidth="0.7" opacity="0.85" />
      </g>

      {/* SLIDING HORIZONTAL SCABBARD (Saya) sliding rightward 0 -> 186px with loading progress */}
      <g
        ref={scabbardRef}
        data-testid="intro-katana-scabbard"
        style={{
          transform: `translate3d(${offsetPx.toFixed(2)}px, 0, 0)`,
          willChange: 'transform',
        }}
        filter={`url(#${brushFilterId})`}
      >
        {/* Curved urushi lacquer Saya body */}
        <path
          d="M116 22.0 L116 38.6 C206 40.0 294 38.2 343 34.4 C349 33.8 352 31.4 352 28.6 C352 25.6 348.8 23.0 342.5 22.2 C292 23.4 205 23.8 116 22.0 Z"
          fill={`url(#${sayaGradId})`}
          stroke={p.sayaStroke}
          strokeWidth="1.4"
        />
        <path
          d="M130 35.8 C210 36.6 284 35.6 334 32.8"
          stroke={p.goldAccent}
          strokeWidth="0.65"
          strokeOpacity="0.32"
          strokeLinecap="round"
        />
        {/* Koiguchi ring */}
        <path
          d="M115.5 21.2 L124 21.6 L124 39.0 L115.5 39.4 Z"
          fill={p.vermilion}
          stroke={p.sayaStroke}
          strokeWidth="1.0"
        />
        <line x1="119.5" y1="22" x2="119.5" y2="38.5" stroke={p.goldAccent} strokeWidth="0.7" opacity="0.9" />

        {/* Kurikata wrap & hanging artistic Sageo cord + loops */}
        <rect x="164" y="21.8" width="4.4" height="17.2" rx="1" fill={p.vermilion} />
        <rect x="172" y="21.9" width="4.4" height="17.0" rx="1" fill={p.vermilion} />
        <rect x="180" y="22.0" width="4.4" height="16.8" rx="1" fill={p.vermilion} />
        <path
          d="M172 39 C176 52 192 56 206 46 C214 40 222 44 232 49"
          stroke={p.vermilion}
          strokeWidth="2.1"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M180 39 C185 49 196 51 208 43"
          stroke={p.goldAccent}
          strokeWidth="0.85"
          strokeLinecap="round"
          opacity="0.8"
          fill="none"
        />

        {/* Gold-Makie Sakura Blossoms on lacquer Saya */}
        <g transform="translate(248, 30.2) scale(0.82)" opacity="0.9">
          <circle cx="0" cy="-3.4" r="1.65" fill={p.goldAccent} />
          <circle cx="3.2" cy="-1.1" r="1.65" fill={p.goldAccent} />
          <circle cx="2.0" cy="2.7" r="1.65" fill={p.goldAccent} />
          <circle cx="-2.0" cy="2.7" r="1.65" fill={p.goldAccent} />
          <circle cx="-3.2" cy="-1.1" r="1.65" fill={p.goldAccent} />
          <circle cx="0" cy="0" r="1.3" fill={p.vermilion} />
        </g>
        <g transform="translate(296, 29.2) scale(0.65)" opacity="0.82">
          <circle cx="0" cy="-3.4" r="1.65" fill={p.goldAccent} />
          <circle cx="3.2" cy="-1.1" r="1.65" fill={p.goldAccent} />
          <circle cx="2.0" cy="2.7" r="1.65" fill={p.goldAccent} />
          <circle cx="-2.0" cy="2.7" r="1.65" fill={p.goldAccent} />
          <circle cx="-3.2" cy="-1.1" r="1.65" fill={p.goldAccent} />
          <circle cx="0" cy="0" r="1.3" fill={p.vermilion} />
        </g>

        {/* Kojiri tip */}
        <path
          d="M337 22.2 L345.5 22.8 C349.8 23.6 352 25.8 352 28.6 C352 31.4 349.8 33.6 345.2 34.2 L337 34.8 Z"
          fill={p.vermilion}
          stroke={p.sayaStroke}
          strokeWidth="0.9"
        />
      </g>

      {/* FIXED HORIZONTAL HILT (Tsuka) & MOKKO SAKURA TSUBA */}
      <g data-testid="intro-katana-hilt" filter={`url(#${brushFilterId})`}>
        {/* Kashira pommel */}
        <path
          d="M11.5 24.4 C9.2 24.4 9.2 36.4 11.5 36.4 L19 36.8 L19 24.0 Z"
          fill={p.tsubaFill}
          stroke={p.hiltStroke}
          strokeWidth="1.3"
        />
        <line x1="17.5" y1="24.5" x2="17.5" y2="36.2" stroke={p.goldAccent} strokeWidth="0.8" />

        {/* Hilt vermilion underlay */}
        <path
          d="M19 24.2 L99 24.2 L99 36.6 L19 36.6 Z"
          fill={p.hiltUnderlay}
          stroke={p.hiltStroke}
          strokeWidth="1.25"
        />

        {/* Diamond Tsuka-ito cord wraps */}
        {[19, 29, 39, 49, 59, 69, 79, 89].map((xPos) => (
          <path
            key={xPos}
            d={`M${xPos} 24.2 L${xPos + 5} 30.4 L${xPos} 36.6 L${xPos + 10} 36.6 L${xPos + 5} 30.4 L${xPos + 10} 24.2 Z`}
            fill={p.hiltFill}
            stroke={p.goldAccent}
            strokeOpacity="0.45"
            strokeWidth="0.58"
          />
        ))}

        {/* Gold Menuki */}
        <path d="M54 27 Q59 29.8 55 31 Q51 30 54 27 Z" fill={p.goldAccent} opacity="0.92" />

        {/* Fuchi collar */}
        <path
          d="M99 23.6 L107 23.4 L107 37.2 L99 37.0 Z"
          fill={p.tsubaFill}
          stroke={p.hiltStroke}
          strokeWidth="1.2"
        />
        <line x1="102.5" y1="24" x2="102.5" y2="36.6" stroke={p.goldAccent} strokeWidth="0.8" />

        {/* Ornate Edo Mokko-Gata Carved Tsuba */}
        <path
          d="M109.5 11.5 C106 14 106.8 21.5 106.8 30.4 C106.8 39.3 106 46.8 109.5 49.3 C111.8 50.8 114.2 50.8 116.2 49.3 C119.2 46.8 118.4 39.3 118.4 30.4 C118.4 21.5 119.2 14 116.2 11.5 C114.2 10 111.8 10 109.5 11.5 Z"
          fill={p.tsubaFill}
          stroke={p.tsubaStroke}
          strokeWidth="1.55"
        />
        <path
          d="M111.2 14.5 C109.4 18 109.6 24 109.6 30.4 C109.6 36.8 109.4 42.8 111.2 46.3"
          stroke={p.goldAccent}
          strokeWidth="0.85"
          strokeLinecap="round"
          opacity="0.85"
        />
        <circle cx="112.6" cy="17.8" r="1.45" fill={p.vermilion} />
        <circle cx="112.6" cy="43.0" r="1.45" fill={p.vermilion} />
        <rect x="110.9" y="24.2" width="3.4" height="12.4" rx="1.2" fill={p.vermilion} />
      </g>
    </svg>
  );
}
