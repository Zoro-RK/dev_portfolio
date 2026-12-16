import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeHorizontalScrollTrack,
  computeIntroChoreography,
  computeKatanaDrawState,
  computeLowerSectionPetalOpacity,
  computeScrollProgress,
  computeSectionPetalAlpha,
  computeSectionScrollFactor,
  computeSectionVisibility,
  createSakuraPetals,
  easeOutQuart,
  filterWorksByCategory,
  getLoaderStateAtTime,
  hasValidationErrors,
  INTRO_TIMELINE,
  projectSakuraPoint3D,
  resolveActiveSectionId,
  resolveInitialTheme,
  stepKatanaScabbardSmooth,
  stepRibbonPhysics,
  stepSakuraPetal,
  toggleThemeMode,
  validateInquiryForm,
} from './studioLogic';
import { STUDIO_WORKS } from '../data/studioData';

test('computeScrollProgress clamps cleanly between 0 and 1', () => {
  assert.equal(computeScrollProgress(0, 2000, 1000), 0);
  assert.equal(computeScrollProgress(500, 2000, 1000), 0.5);
  assert.equal(computeScrollProgress(1000, 2000, 1000), 1);
  assert.equal(computeScrollProgress(1500, 2000, 1000), 1);
  assert.equal(computeScrollProgress(-100, 2000, 1000), 0);
  assert.equal(computeScrollProgress(0, 800, 1000), 0);
});

test('resolveActiveSectionId tracks the active chapter based on scroll offset', () => {
  const offsets = [
    { id: 'sanctuary', top: 0 },
    { id: 'about', top: 900 },
    { id: 'works', top: 1800 },
    { id: 'craft', top: 2800 },
    { id: 'contact', top: 3700 },
  ];

  assert.equal(resolveActiveSectionId(0, offsets, 900), 'sanctuary');
  assert.equal(resolveActiveSectionId(700, offsets, 900), 'about');
  assert.equal(resolveActiveSectionId(1600, offsets, 900), 'works');
  assert.equal(resolveActiveSectionId(2600, offsets, 900), 'craft');
  assert.equal(resolveActiveSectionId(3500, offsets, 900), 'contact');
});

test('getLoaderStateAtTime progresses from Hello World coding phrases to MOIDEV logo sync', () => {
  const start = getLoaderStateAtTime(0);
  assert.equal(start.phase, 'coding');
  assert.equal(start.currentPhrase, 'Hello World');

  const midCoding = getLoaderStateAtTime(1200);
  assert.equal(midCoding.phase, 'coding');
  assert.notEqual(midCoding.currentPhrase, 'Hello World');

  const logoReveal = getLoaderStateAtTime(2600);
  assert.equal(logoReveal.phase, 'logo');
  assert.equal(logoReveal.currentPhrase, 'MOIDEV');

  const syncing = getLoaderStateAtTime(3600);
  assert.equal(syncing.phase, 'syncing');

  const complete = getLoaderStateAtTime(4200);
  assert.equal(complete.phase, 'complete');
  assert.equal(complete.progress, 1);
});

test('filterWorksByCategory filters portfolio works accurately', () => {
  assert.equal(filterWorksByCategory(STUDIO_WORKS, 'All Works').length, STUDIO_WORKS.length);
  const enterpriseWorks = filterWorksByCategory(STUDIO_WORKS, 'Enterprise Systems');
  assert.equal(enterpriseWorks.length, 2);
  assert.ok(enterpriseWorks.every((w) => w.category === 'Enterprise Systems'));

  const commerceWorks = filterWorksByCategory(STUDIO_WORKS, 'Commerce & Retail');
  assert.equal(commerceWorks.length, 2);

  const platformWorks = filterWorksByCategory(STUDIO_WORKS, 'Platforms & EdTech');
  assert.equal(platformWorks.length, 2);
});

test('validateInquiryForm rejects invalid fields and accepts valid submissions', () => {
  const emptyErrors = validateInquiryForm({
    name: '',
    email: 'invalid-email',
    discipline: '3D & WebGL Sanctuary',
    brief: 'short',
  });
  assert.equal(hasValidationErrors(emptyErrors), true);
  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.brief);

  const validErrors = validateInquiryForm({
    name: 'Hana Sato',
    email: 'hana@studio.jp',
    discipline: '3D & WebGL Sanctuary',
    brief: 'We are commissioning an interactive 3D sanctuary for our autumn exhibition.',
  });
  assert.equal(hasValidationErrors(validErrors), false);
});

test('computeKatanaDrawState unsheathes the scabbard proportionally with scroll progress', () => {
  const sheathed = computeKatanaDrawState(0, 120);
  assert.equal(sheathed.percent, 0);
  assert.equal(sheathed.scabbardOffsetPx, 0);
  assert.equal(sheathed.isFullyDrawn, false);

  const halfDrawn = computeKatanaDrawState(0.5, 120);
  assert.equal(halfDrawn.percent, 50);
  assert.equal(halfDrawn.scabbardOffsetPx, 60);
  assert.equal(halfDrawn.exposedBladeRatio, 0.5);
  assert.equal(halfDrawn.isFullyDrawn, false);

  const fullyDrawn = computeKatanaDrawState(1, 120);
  assert.equal(fullyDrawn.percent, 100);
  assert.equal(fullyDrawn.scabbardOffsetPx, 120);
  assert.equal(fullyDrawn.isFullyDrawn, true);
});

test('theme helpers toggle cleanly and default safely to dark', () => {
  assert.equal(resolveInitialTheme(null), 'dark');
  assert.equal(resolveInitialTheme('invalid'), 'dark');
  assert.equal(resolveInitialTheme('light'), 'light');
  assert.equal(toggleThemeMode('dark'), 'light');
  assert.equal(toggleThemeMode('light'), 'dark');
});

test('computeSectionScrollFactor centers cleanly at 0 and clamps to [-1, 1]', () => {
  // Viewport 1000, section 1000 at top=0 -> perfectly centered -> 0
  assert.equal(computeSectionScrollFactor(0, 1000, 1000), 0);
  // Section far below viewport -> -1
  assert.equal(computeSectionScrollFactor(2000, 800, 1000), -1);
  // Section scrolled above viewport -> 1
  assert.equal(computeSectionScrollFactor(-2000, 800, 1000), 1);
  // Non-finite inputs return 0 safely
  assert.equal(computeSectionScrollFactor(Number.NaN, 800, 1000), 0);
});

test('easeOutQuart clamps [0,1] and decelerates monotonically', () => {
  assert.equal(easeOutQuart(-0.5), 0);
  assert.equal(easeOutQuart(0), 0);
  assert.equal(easeOutQuart(1), 1);
  assert.equal(easeOutQuart(2), 1);
  assert.ok(easeOutQuart(0.5) > 0.9);
});

test('computeHorizontalScrollTrack translates sideways proportionally across sticky runway', () => {
  // Before entering sticky top
  const before = computeHorizontalScrollTrack(200, 3000, 1000, 2600, 1200);
  assert.equal(before.progress, 0);
  assert.equal(before.maxTranslatePx, 1400);
  assert.equal(Math.abs(before.translateXPx), 0);

  // Midpoint: scrollable distance = 2000, sectionTop = -1000 -> 0.5 -> -700px
  const mid = computeHorizontalScrollTrack(-1000, 3000, 1000, 2600, 1200);
  assert.equal(mid.progress, 0.5);
  assert.equal(mid.translateXPx, -700);

  // Past end: clamped to 1 -> -1400px
  const end = computeHorizontalScrollTrack(-2600, 3000, 1000, 2600, 1200);
  assert.equal(end.progress, 1);
  assert.equal(end.translateXPx, -1400);

  // Track narrower than container -> no horizontal overflow translation
  const single = computeHorizontalScrollTrack(-500, 2000, 1000, 900, 1200);
  assert.equal(single.maxTranslatePx, 0);
  assert.equal(Math.abs(single.translateXPx), 0);
});

test('computeIntroChoreography keeps loading and landing scales continuous across handoff', () => {
  const atStart = computeIntroChoreography(0);
  assert.equal(atStart.loader.phase, 'coding');
  assert.equal(atStart.brandOpacity, 0);
  assert.equal(atStart.cameraProgress, 0);
  assert.ok(Math.abs(atStart.bgScale - 1.08) < 1e-4);

  const beforeHandoff = computeIntroChoreography(INTRO_TIMELINE.logoEndMs);
  const afterHandoff = computeIntroChoreography(INTRO_TIMELINE.logoEndMs + 1);
  assert.ok(Math.abs(beforeHandoff.bgScale - 1.34) < 1e-4);
  assert.ok(Math.abs(afterHandoff.bgScale - 1.34) < 1e-3);
  assert.ok(Math.abs(beforeHandoff.brandScale - afterHandoff.brandScale) < 1e-3);

  const midDrone = computeIntroChoreography(INTRO_TIMELINE.logoEndMs + INTRO_TIMELINE.droneDurationMs * 0.5);
  assert.equal(midDrone.irisActive, true);
  assert.ok(midDrone.cameraProgress > 0.45 && midDrone.cameraProgress < 0.55);

  const settled = computeIntroChoreography(INTRO_TIMELINE.totalMs);
  assert.equal(settled.settled, true);
  assert.equal(settled.irisActive, false);
  assert.equal(settled.cameraProgress, 1);
  assert.ok(Math.abs(settled.bgScale - 1.08) < 1e-4);
  assert.ok(Math.abs(settled.brandScale - 1.0) < 1e-4);
  assert.equal(settled.navVisible, true);
});

test('stepRibbonPhysics deflects ribbons on cursor hover and stays calm when pointer is away', () => {
  const rest = { angleZ: 0, velZ: 0, angleX: 0, velX: 0, hoverEnergy: 0 };

  // Pointer far from ribbon -> zero hover energy, small ambient breeze angle
  const far = stepRibbonPhysics(rest, {
    dt: 0.016,
    elapsedSec: 0.5,
    phase: 0,
    cursorDxNdc: 0.85,
    cursorDyNdc: 0.75,
    cursorVelXNdc: 0.2,
    cursorVelYNdc: 0,
    cursorActive: true,
  });
  assert.equal(far.hoverEnergy, 0);
  assert.ok(Math.abs(far.angleZ) < 0.05);

  // Pointer sweeping directly over the ribbon -> injects velocity and swings ribbon
  let brushed = stepRibbonPhysics(rest, {
    dt: 0.016,
    elapsedSec: 0.5,
    phase: 0,
    cursorDxNdc: 0.01,
    cursorDyNdc: -0.02,
    cursorVelXNdc: 0.08,
    cursorVelYNdc: 0.02,
    cursorActive: true,
  });
  assert.ok(brushed.hoverEnergy > 0.7);
  assert.ok(brushed.velZ > 0.5);
  assert.ok(Math.abs(brushed.angleZ) > 0.01);

  // Release pointer -> spring restores toward calm angle smoothly without NaN
  for (let i = 0; i < 120; i++) {
    brushed = stepRibbonPhysics(brushed, {
      dt: 0.016,
      elapsedSec: 0.5 + i * 0.016,
      phase: 0,
      cursorDxNdc: 1.5,
      cursorDyNdc: 1.5,
      cursorVelXNdc: 0,
      cursorVelYNdc: 0,
      cursorActive: true,
    });
  }
  assert.ok(Number.isFinite(brushed.angleZ));
  assert.ok(Math.abs(brushed.angleZ) < 0.08);
});

test('stepKatanaScabbardSmooth smoothly approaches target offset and settles cleanly', () => {
  let current = 0;
  const target = 230;

  const firstStep = stepKatanaScabbardSmooth(current, target, 0.016);
  assert.ok(firstStep.offsetPx > 40 && firstStep.offsetPx < target);
  assert.equal(firstStep.settled, false);

  current = firstStep.offsetPx;
  let settled = false;
  for (let i = 0; i < 60; i++) {
    const next = stepKatanaScabbardSmooth(current, target, 0.016);
    assert.ok(next.offsetPx >= current && next.offsetPx <= target);
    current = next.offsetPx;
    settled = next.settled;
    if (settled) break;
  }

  assert.equal(settled, true);
  assert.equal(current, target);
});

test('floating sakura petal helpers cap at 7, stay inside section bounds, and fade at section edges', () => {
  const aboutPetals = createSakuraPetals(12, 1440, 900, 0);
  const craftPetals = createSakuraPetals(7, 1440, 900, 3);
  assert.equal(aboutPetals.length, 7);
  assert.equal(craftPetals.length, 7);
  assert.notEqual(aboutPetals[0].x, craftPetals[0].x);
  assert.ok(aboutPetals.every((p) => p.x >= 0 && p.x <= 1440 && p.y >= 0 && p.y <= 900));
  assert.ok(aboutPetals.every((p) => p.vx > 0 && p.vy > 0));

  const moved = stepSakuraPetal(aboutPetals[0], 0.016, 1.0, 1440, 900);
  assert.ok(moved.y > aboutPetals[0].y);
  assert.ok(moved.x > aboutPetals[0].x);
  assert.ok(Number.isFinite(moved.rotX) && Number.isFinite(moved.rotY));

  const proj = projectSakuraPoint3D(10, -5, 0.3, 0.4, 0.2);
  assert.ok(Number.isFinite(proj.x) && Number.isFinite(proj.y));

  // Reaching section bottom wraps back to top of the same section
  const wrapped = stepSakuraPetal(
    { ...aboutPetals[0], y: 900 },
    0.016,
    1.0,
    1440,
    900,
  );
  assert.ok(wrapped.y < 0);

  // Per-section alpha envelope starts faded at top, full in middle, and ends at section bottom
  assert.equal(computeSectionPetalAlpha(-15, 800, 1), 0);
  assert.equal(computeSectionPetalAlpha(800, 800, 1), 0);
  assert.equal(computeSectionPetalAlpha(300, 800, 0.9), 0.9);
  const nearBottom = computeSectionPetalAlpha(770, 800, 1);
  assert.ok(nearBottom > 0 && nearBottom < 0.5);

  assert.equal(computeLowerSectionPetalOpacity(0, 900), 0);
  assert.equal(computeLowerSectionPetalOpacity(300, 900), 0);
  const mid = computeLowerSectionPetalOpacity(600, 900);
  assert.ok(mid > 0 && mid < 1);
  assert.equal(computeLowerSectionPetalOpacity(900, 900), 1);
});

test('computeSectionVisibility fades in on scroll down, stays visible past section, and fades away when scrolled back up', () => {
  // Offscreen below viewport (either before scroll down or after scrolling back up) -> hidden
  const below = computeSectionVisibility(1000, 900, 900);
  assert.equal(below.opacity, 0);
  assert.ok(below.translateYPx > 0);

  // Partially entering from bottom (or leaving bottom while scrolling back up) -> partial fade
  const enteringBottom = computeSectionVisibility(760, 900, 900);
  assert.ok(enteringBottom.opacity > 0 && enteringBottom.opacity < 1);
  assert.ok(enteringBottom.translateYPx > 0);

  // Centered / aligned to top -> full opacity, zero drift
  const focused = computeSectionVisibility(0, 900, 900);
  assert.equal(focused.opacity, 1);
  assert.equal(focused.translateYPx, 0);

  // Tall sticky section (3000px) occupying viewport -> full opacity
  const tallFocused = computeSectionVisibility(-1200, 3000, 900);
  assert.equal(tallFocused.opacity, 1);
  assert.equal(tallFocused.translateYPx, 0);

  // Scrolled down past section to next section -> remains visible (does NOT fade away above)
  const pastTop = computeSectionVisibility(-760, 900, 900);
  assert.equal(pastTop.opacity, 1);
  assert.equal(pastTop.translateYPx, 0);

  const farAbove = computeSectionVisibility(-1500, 900, 900);
  assert.equal(farAbove.opacity, 1);
  assert.equal(farAbove.translateYPx, 0);
});


