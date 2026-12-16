import {
  LOADER_PHRASES,
  SECTION_WAYPOINTS,
  type WorkCategory,
  type WorkProject,
} from '../data/studioData';

export interface InquiryFormValues {
  name: string;
  email: string;
  discipline?: string;
  brief: string;
}

export interface InquiryValidationErrors {
  name?: string;
  email?: string;
  brief?: string;
}

export interface LoaderState {
  phase: 'coding' | 'logo' | 'syncing' | 'complete';
  phraseIndex: number;
  currentPhrase: string;
  progress: number;
}

export function computeScrollProgress(
  scrollTop: number,
  scrollHeight: number,
  clientHeight: number,
): number {
  const maxScroll = scrollHeight - clientHeight;
  if (maxScroll <= 0) return 0;
  const raw = scrollTop / maxScroll;
  return Math.max(0, Math.min(1, raw));
}

export function resolveActiveSectionId(
  scrollTop: number,
  sectionOffsets: Array<{ id: string; top: number }>,
  viewportHeight: number,
): string {
  if (sectionOffsets.length === 0) {
    return SECTION_WAYPOINTS[0].id;
  }

  const triggerLine = scrollTop + viewportHeight * 0.35;
  let activeId = sectionOffsets[0].id;

  for (const section of sectionOffsets) {
    if (section.top <= triggerLine) {
      activeId = section.id;
    } else {
      break;
    }
  }

  return activeId;
}

export const INTRO_TIMELINE = {
  codingEndMs: 2200,
  logoEndMs: 3400,
  syncEndMs: 4000,
  droneDurationMs: 4500,
  irisDurationMs: 2600,
  navRevealMs: 6500,
  totalMs: 7900,
} as const;

export function easeInOutCubic(t: number): number {
  const c = Number.isFinite(t) ? Math.max(0, Math.min(1, t)) : 0;
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export interface IntroChoreographyState {
  loader: LoaderState;
  bgScale: number;
  irisActive: boolean;
  irisStopPercent: number;
  mistOpacity: number;
  chromeOpacity: number;
  brandOpacity: number;
  brandScale: number;
  cameraProgress: number;
  navVisible: boolean;
  settled: boolean;
}

export function getLoaderStateAtTime(elapsedMs: number): LoaderState {
  const { codingEndMs, logoEndMs, syncEndMs } = INTRO_TIMELINE;
  const clamped = Number.isFinite(elapsedMs) ? Math.max(0, elapsedMs) : 0;
  const progress = Math.min(1, clamped / logoEndMs);

  if (clamped < codingEndMs) {
    const stepMs = codingEndMs / LOADER_PHRASES.length;
    const phraseIndex = Math.min(
      LOADER_PHRASES.length - 1,
      Math.floor(clamped / stepMs),
    );
    return {
      phase: 'coding',
      phraseIndex,
      currentPhrase: LOADER_PHRASES[phraseIndex],
      progress,
    };
  }

  if (clamped < logoEndMs) {
    return {
      phase: 'logo',
      phraseIndex: LOADER_PHRASES.length - 1,
      currentPhrase: 'MOIDEV',
      progress,
    };
  }

  if (clamped < syncEndMs) {
    return {
      phase: 'syncing',
      phraseIndex: LOADER_PHRASES.length - 1,
      currentPhrase: 'MOIDEV',
      progress: 1,
    };
  }

  return {
    phase: 'complete',
    phraseIndex: LOADER_PHRASES.length - 1,
    currentPhrase: 'MOIDEV',
    progress: 1,
  };
}

export function computeIntroChoreography(elapsedMs: number): IntroChoreographyState {
  const {
    codingEndMs,
    logoEndMs,
    syncEndMs,
    droneDurationMs,
    irisDurationMs,
    navRevealMs,
    totalMs,
  } = INTRO_TIMELINE;

  const t = Number.isFinite(elapsedMs) ? Math.max(0, elapsedMs) : 0;
  const loader = getLoaderStateAtTime(t);

  const codingT = Math.min(1, t / codingEndMs);
  const pushEase = easeInOutCubic((t - codingEndMs) / (logoEndMs - codingEndMs));
  const syncEase = easeInOutCubic((t - logoEndMs) / (syncEndMs - logoEndMs));
  const droneRaw = Math.min(1, Math.max(0, (t - logoEndMs) / droneDurationMs));
  const droneEase = easeInOutCubic(droneRaw);
  const irisRaw = Math.min(1, Math.max(0, (t - logoEndMs) / irisDurationMs));
  const irisEase = easeInOutCubic(irisRaw);

  const bgScale =
    t <= logoEndMs
      ? 1.08 + 0.06 * codingT + 0.2 * pushEase
      : 1.34 - 0.26 * droneEase;

  const irisActive = t >= logoEndMs && irisRaw < 1;
  const irisStopPercent = 28 + 112 * irisEase;

  const mistOpacity =
    t <= codingEndMs
      ? 0.86
      : t <= logoEndMs
        ? 0.86 - 0.28 * pushEase
        : 0.58 * (1 - syncEase);

  const chromeOpacity = t <= logoEndMs ? 1 : 1 - syncEase;

  const brandOpacity = Math.min(1, Math.max(0, (t - codingEndMs) / 420));
  const brandScale =
    t <= logoEndMs
      ? 0.94 + 0.5798 * pushEase
      : 1 / (0.658 + 0.342 * droneEase);

  return {
    loader,
    bgScale,
    irisActive,
    irisStopPercent,
    mistOpacity,
    chromeOpacity,
    brandOpacity,
    brandScale,
    cameraProgress: droneEase,
    navVisible: t >= navRevealMs,
    settled: t >= totalMs,
  };
}

export function filterWorksByCategory(
  works: WorkProject[],
  category: WorkCategory,
): WorkProject[] {
  if (category === 'All Works') {
    return works;
  }
  return works.filter((work) => work.category === category);
}

export function validateInquiryForm(
  values: InquiryFormValues,
): InquiryValidationErrors {
  const errors: InquiryValidationErrors = {};

  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!values.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!emailPattern.test(values.email.trim())) {
    errors.email = 'Please provide a valid email address.';
  }

  if (!values.brief.trim() || values.brief.trim().length < 15) {
    errors.brief = 'Please share a brief overview (at least 15 characters).';
  }

  return errors;
}

export function hasValidationErrors(errors: InquiryValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

export interface KatanaDrawState {
  progress: number;
  percent: number;
  scabbardOffsetPx: number;
  exposedBladeRatio: number;
  isFullyDrawn: boolean;
}

export function computeKatanaDrawState(
  progress: number,
  maxDrawPx = 118,
): KatanaDrawState {
  const clamped = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;
  const safeMax = Math.max(0, maxDrawPx);
  const scabbardOffsetPx = Math.round(clamped * safeMax * 100) / 100;

  return {
    progress: clamped,
    percent: Math.round(clamped * 100),
    scabbardOffsetPx,
    exposedBladeRatio: clamped,
    isFullyDrawn: clamped >= 0.99,
  };
}

/**
 * Advances the scabbard Y offset smoothly toward the scroll-driven target offset
 * without CSS-transition frame-restart stutter during 60fps scrolling.
 */
export function stepKatanaScabbardSmooth(
  currentOffsetPx: number,
  targetOffsetPx: number,
  dtSec: number,
  responseRate = 18,
): { offsetPx: number; settled: boolean } {
  const safeCurrent = Number.isFinite(currentOffsetPx) ? currentOffsetPx : 0;
  const safeTarget = Number.isFinite(targetOffsetPx) ? targetOffsetPx : 0;
  const dt = Number.isFinite(dtSec) ? Math.max(0, Math.min(0.05, dtSec)) : 0;

  const delta = safeTarget - safeCurrent;
  if (Math.abs(delta) <= 0.04) {
    return { offsetPx: safeTarget, settled: true };
  }

  const alpha = 1 - Math.exp(-Math.max(1, responseRate) * dt);
  const nextOffset = safeCurrent + delta * alpha;
  const isSettled = Math.abs(safeTarget - nextOffset) <= 0.04;
  return {
    offsetPx: isSettled ? safeTarget : Math.round(nextOffset * 1000) / 1000,
    settled: isSettled,
  };
}

export function toggleThemeMode(current: 'dark' | 'light'): 'dark' | 'light' {
  return current === 'dark' ? 'light' : 'dark';
}

export function resolveInitialTheme(storedValue: string | null): 'dark' | 'light' {
  return storedValue === 'light' ? 'light' : 'dark';
}

export function easeOutQuart(t: number): number {
  const clamped = Number.isFinite(t) ? Math.max(0, Math.min(1, t)) : 0;
  return 1 - Math.pow(1 - clamped, 4);
}

/**
 * Computes normalized section scroll factor in [-1, 1] where 0 indicates
 * the section center is aligned with the viewport center.
 */
export function computeSectionScrollFactor(
  rectTop: number,
  rectHeight: number,
  viewportHeight: number,
): number {
  if (!Number.isFinite(rectTop) || !Number.isFinite(rectHeight) || !Number.isFinite(viewportHeight)) {
    return 0;
  }
  const span = Math.max(1, viewportHeight + Math.max(0, rectHeight));
  const sectionCenter = rectTop + Math.max(0, rectHeight) * 0.5;
  const viewportCenter = viewportHeight * 0.5;
  const normalized = (viewportCenter - sectionCenter) / (span * 0.5);
  return Math.max(-1, Math.min(1, normalized));
}

export interface SectionVisibilityState {
  opacity: number;
  translateYPx: number;
}

/**
 * Computes directional scroll-driven section visibility (`opacity` in [0, 1] and
 * `translateYPx` drift): sections fade in smoothly when scrolling down into view,
 * remain visible (`opacity: 1`) when scrolling down past them into subsequent sections,
 * and fade away only when scrolled back up toward the top.
 */
export function computeSectionVisibility(
  rectTop: number,
  rectHeight: number,
  viewportHeight: number,
): SectionVisibilityState {
  if (
    !Number.isFinite(rectTop) ||
    !Number.isFinite(rectHeight) ||
    !Number.isFinite(viewportHeight) ||
    rectHeight <= 0 ||
    viewportHeight <= 0
  ) {
    return { opacity: 1, translateYPx: 0 };
  }

  // Sections at or above the top edge stay fully visible when moving down to next sections
  if (rectTop <= 0) {
    return { opacity: 1, translateYPx: 0 };
  }

  const visibleFromBottom = Math.max(0, viewportHeight - rectTop);
  const referencePx = Math.max(1, Math.min(rectHeight, viewportHeight));
  const coverage = visibleFromBottom / referencePx;
  const fadeSpan = 0.4;
  const linear = Math.max(0, Math.min(1, coverage / fadeSpan));
  const eased = linear * linear * (3 - 2 * linear);

  const maxDrift = 22;
  const translateYPx = Math.round((1 - eased) * maxDrift * 100) / 100;

  return {
    opacity: Math.round(eased * 1000) / 1000,
    translateYPx: Math.abs(translateYPx) === 0 ? 0 : translateYPx,
  };
}

export interface HorizontalTrackState {
  progress: number;
  maxTranslatePx: number;
  translateXPx: number;
}

/**
 * Maps vertical scroll position across a sticky runway section to horizontal track translation.
 * Progress is 0 while sectionTop >= 0, reaches 1 when the sticky runway finishes scrolling,
 * and translates leftward up to -(trackScrollWidth - containerWidth).
 */
export function computeHorizontalScrollTrack(
  sectionTop: number,
  sectionHeight: number,
  viewportHeight: number,
  trackScrollWidth: number,
  containerWidth: number,
): HorizontalTrackState {
  const maxTranslatePx = Math.max(0, trackScrollWidth - containerWidth);
  const scrollableDistance = sectionHeight - viewportHeight;

  if (
    !Number.isFinite(sectionTop) ||
    !Number.isFinite(scrollableDistance) ||
    scrollableDistance <= 0
  ) {
    return { progress: 0, maxTranslatePx, translateXPx: 0 };
  }

  const rawProgress = -sectionTop / scrollableDistance;
  const progress = Math.max(0, Math.min(1, rawProgress));
  const translateXPx = -Math.round(progress * maxTranslatePx * 100) / 100;

  return { progress, maxTranslatePx, translateXPx };
}

export interface RibbonPhysicsState {
  angleZ: number;
  velZ: number;
  angleX: number;
  velX: number;
  hoverEnergy: number;
}

export interface RibbonPhysicsInput {
  dt: number;
  elapsedSec: number;
  phase: number;
  cursorDxNdc: number;
  cursorDyNdc: number;
  cursorVelXNdc: number;
  cursorVelYNdc: number;
  cursorActive: boolean;
  hitRadiusNdc?: number;
}

/**
 * Advances spring-damped motion for a hanging shide ribbon on the Torii arch.
 * Keeps a calm ambient breeze at rest and kicks into responsive flutter + directional
 * swing when the cursor passes over or near the ribbon.
 */
export function stepRibbonPhysics(
  state: RibbonPhysicsState,
  input: RibbonPhysicsInput,
): RibbonPhysicsState {
  const dt = Number.isFinite(input.dt) ? Math.max(0, Math.min(0.05, input.dt)) : 0;
  const radius = input.hitRadiusNdc ?? 0.24;

  const dist = Math.hypot(input.cursorDxNdc, input.cursorDyNdc);
  const rawProximity =
    input.cursorActive && Number.isFinite(dist) && dist < radius
      ? 1 - dist / radius
      : 0;
  const proximity = rawProximity * rawProximity;

  const nextHoverEnergy = Math.max(
    proximity,
    state.hoverEnergy * Math.exp(-3.4 * dt),
  );

  const breezeZ =
    Math.sin(input.elapsedSec * 1.45 + input.phase) * (0.038 + nextHoverEnergy * 0.085);
  const breezeX =
    Math.cos(input.elapsedSec * 1.15 + input.phase) * (0.032 + nextHoverEnergy * 0.095);

  let velZ = state.velZ;
  let velX = state.velX;

  if (proximity > 0) {
    const safeVx = Number.isFinite(input.cursorVelXNdc) ? input.cursorVelXNdc : 0;
    const safeVy = Number.isFinite(input.cursorVelYNdc) ? input.cursorVelYNdc : 0;
    const repelSign = input.cursorDxNdc >= 0 ? -1 : 1;
    const speed = Math.hypot(safeVx, safeVy);

    // Cursor sweep impulse + gentle sideways deflection away from hovering pointer
    velZ += (safeVx * 26 + repelSign * 1.45 * dt * 60 * 0.14) * proximity;
    velX += (safeVy * 18 + (0.6 + speed * 22) * Math.sin(input.elapsedSec * 9 + input.phase) * 0.25) * proximity;
  }

  // Spring restoring toward ambient breeze equilibrium
  const stiffness = 34;
  const damping = 4.6;
  const accZ = -stiffness * (state.angleZ - breezeZ) - damping * velZ;
  const accX = -stiffness * (state.angleX - breezeX) - damping * velX;

  velZ = Math.max(-10, Math.min(10, velZ + accZ * dt));
  velX = Math.max(-10, Math.min(10, velX + accX * dt));

  const angleZ = Math.max(-0.68, Math.min(0.68, state.angleZ + velZ * dt));
  const angleX = Math.max(-0.56, Math.min(0.56, state.angleX + velX * dt));

  return {
    angleZ,
    velZ,
    angleX,
    velX,
    hoverEnergy: nextHoverEnergy,
  };
}

export interface SakuraPetalParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vr: number;
  tiltPhase: number;
  tiltSpeed: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  swayPhase: number;
  swayAmp: number;
  opacity: number;
  toneIndex: number;
}

/**
 * Computes deterministic initial floating sakura petals distributed cleanly across the viewport,
 * matching the landing-page 3D sakura diagonal angle (+X rightward drift, +Y downward fall) and 3D tumble.
 */
export function createSakuraPetals(
  count: number,
  width: number,
  height: number,
  seedOffset = 0,
): SakuraPetalParticle[] {
  const safeCount = Math.max(0, Math.min(7, Math.floor(count)));
  const safeW = Math.max(320, width);
  const safeH = Math.max(320, height);
  const offset = Number.isFinite(seedOffset) ? Math.floor(seedOffset) : 0;

  return Array.from({ length: safeCount }, (_, i) => {
    const s = i + offset * 5;
    const u1 = ((s * 73 + 19) % 101) / 100;
    const u2 = ((s * 137 + 41) % 101) / 100;
    const u3 = ((s * 53 + 7) % 101) / 100;
    const u4 = ((s * 97 + 29) % 101) / 100;

    // Match Hero ShrineScene ratio: driftSpeed (0.32..0.60) & fallSpeed (0.20..0.46)
    const fallSpeed = 24 + u4 * 20;
    const driftSpeed = 34 + u3 * 24;
    const swayPhase = s * 0.77 + u2 * 1.1;

    return {
      x: ((i + 0.25 + u1 * 0.55) / Math.max(1, safeCount)) * safeW,
      y: Math.max(12, Math.min(safeH - 48, ((i * 0.37 + u2 * 0.55) % 0.88) * safeH)),
      vx: driftSpeed,
      vy: fallSpeed,
      size: 13.5 + u3 * 7.5,
      rotation: swayPhase,
      vr: 0.85,
      tiltPhase: swayPhase * 0.7,
      tiltSpeed: 1.1,
      rotX: swayPhase,
      rotY: swayPhase * 0.7,
      rotZ: Math.sin(swayPhase) * 0.75,
      swayPhase,
      swayAmp: 16 + u4 * 12,
      opacity: 0.86 + u3 * 0.14,
      toneIndex: (i + Math.abs(offset)) % 4,
    };
  });
}

/**
 * Advances a single sakura petal particle within its own section bounds using
 * ShrineScene's diagonal down-right drift (+X/+Y) and 3D Euler tumble.
 */
export function stepSakuraPetal(
  petal: SakuraPetalParticle,
  dtSec: number,
  elapsedSec: number,
  width: number,
  height: number,
): SakuraPetalParticle {
  const dt = Number.isFinite(dtSec) ? Math.max(0, Math.min(0.05, dtSec)) : 0;
  const safeW = Math.max(320, width);
  const safeH = Math.max(320, height);
  const marginX = 34;

  const breezeX = Math.cos(elapsedSec * 1.05 + petal.swayPhase) * petal.swayAmp;
  let nextX = petal.x + (petal.vx + breezeX) * dt;
  let nextY = petal.y + petal.vy * dt;

  // End cleanly at the bottom of the section and restart at the top of the same section
  if (nextY >= safeH) {
    nextY = -10;
    nextX = ((nextX + safeW * 0.23) % safeW + safeW) % safeW;
  }
  if (nextX > safeW + marginX) {
    nextX = -marginX;
  } else if (nextX < -marginX) {
    nextX = safeW + marginX;
  }

  const nextRotX = petal.rotX + 1.1 * dt;
  const nextRotY = petal.rotY + 0.85 * dt;
  const nextRotZ = Math.sin(elapsedSec * 1.3 + petal.swayPhase) * 0.75;

  return {
    ...petal,
    x: nextX,
    y: nextY,
    rotation: nextRotZ,
    tiltPhase: nextRotX,
    rotX: nextRotX,
    rotY: nextRotY,
    rotZ: nextRotZ,
  };
}

/**
 * Fades each petal in as it enters near the top of its section and dissolves it cleanly
 * before reaching the bottom edge so sakura never crosses into adjacent sections.
 */
export function computeSectionPetalAlpha(
  y: number,
  sectionHeight: number,
  baseOpacity = 1,
): number {
  if (!Number.isFinite(y) || !Number.isFinite(sectionHeight) || sectionHeight <= 0) {
    return 0;
  }
  const safeBase = Number.isFinite(baseOpacity) ? Math.max(0, Math.min(1, baseOpacity)) : 1;
  if (y <= -12 || y >= sectionHeight) {
    return 0;
  }

  const fadeInSpan = Math.min(44, sectionHeight * 0.14);
  const fadeOutSpan = Math.min(96, sectionHeight * 0.24);

  let envelope = 1;
  if (y < fadeInSpan) {
    const t = Math.max(0, Math.min(1, (y + 12) / (fadeInSpan + 12)));
    envelope = t * t * (3 - 2 * t);
  } else if (y > sectionHeight - fadeOutSpan) {
    const t = Math.max(0, Math.min(1, (sectionHeight - y) / fadeOutSpan));
    envelope = t * t * (3 - 2 * t);
  }

  return Math.round(safeBase * envelope * 1000) / 1000;
}

/**
 * Rotates a 2D petal point (px, py) by 3D Euler angles (rotX, rotY, rotZ) matching ShrineScene's 3D petals.
 */
export function projectSakuraPoint3D(
  px: number,
  py: number,
  rotX: number,
  rotY: number,
  rotZ: number,
): { x: number; y: number } {
  const cx = Math.cos(rotX);
  const sx = Math.sin(rotX);
  const cy = Math.cos(rotY);
  const sy = Math.sin(rotY);
  const cz = Math.cos(rotZ);
  const sz = Math.sin(rotZ);

  // Rotate around X (pz = 0)
  const y1 = py * cx;
  const z1 = py * sx;
  // Rotate around Y
  const x2 = px * cy + z1 * sy;
  // Rotate around Z
  return {
    x: x2 * cz - y1 * sz,
    y: x2 * sz + y1 * cz,
  };
}

/**
 * Smoothly fades in the DOM-level floating sakura petals once scrolled past the 3D Hero sanctuary.
 */
export function computeLowerSectionPetalOpacity(
  scrollTop: number,
  viewportHeight: number,
): number {
  if (!Number.isFinite(scrollTop) || !Number.isFinite(viewportHeight) || viewportHeight <= 0) {
    return 0;
  }
  const start = viewportHeight * 0.42;
  const end = viewportHeight * 0.88;
  const raw = (scrollTop - start) / Math.max(1, end - start);
  return Math.max(0, Math.min(1, raw));
}
