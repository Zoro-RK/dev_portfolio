import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { ThemeMode } from '../data/studioData';
import {
  computeIntroChoreography,
  stepRibbonPhysics,
  type RibbonPhysicsState,
} from '../utils/studioLogic';

interface ShrineSceneProps {
  theme: ThemeMode;
  getIntroElapsedMs?: () => number;
  entranceInstant?: boolean;
}

const SANCTUARY_CAMERA = {
  position: [0, 2.15, 9.35] as [number, number, number],
  lookAt: [0, 2.08, 0] as [number, number, number],
};

const ENTRANCE_START_CAMERA = {
  zStart: -4.6,
  y: 1.85,
  lookAtY: 1.85,
  fov: 40,
};

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Generates high-contrast greyscale Japanese sumi-e dry-brush & washi paper maps.
 * The custom ink-wash shader samples the red channel to break up tonal transitions
 * with authentic brush fibers, woodgrain, watercolor blotches, and paper tooth.
 */
function createSumiBrushTexture(
  kind: 'timber' | 'stone' | 'washi',
  anisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#929292';
    ctx.fillRect(0, 0, 512, 512);

    if (kind === 'timber') {
      // Hand-brushed vertical cedar woodgrain & dry-brush ink streaks
      for (let i = 0; i < 320; i++) {
        const x = (i * 17.3) % 512;
        const w = 1 + (i % 5);
        const light = i % 3 !== 0;
        ctx.fillStyle = light
          ? `rgba(235, 235, 235, ${0.08 + (i % 4) * 0.04})`
          : `rgba(24, 24, 24, ${0.14 + (i % 5) * 0.045})`;
        ctx.fillRect(x, 0, w, 512);
      }

      // Feathered sumi ink wash pooling at top and bottom timber joints
      const topWash = ctx.createLinearGradient(0, 0, 0, 125);
      topWash.addColorStop(0, 'rgba(15, 15, 15, 0.58)');
      topWash.addColorStop(1, 'rgba(15, 15, 15, 0)');
      ctx.fillStyle = topWash;
      ctx.fillRect(0, 0, 512, 125);

      const botWash = ctx.createLinearGradient(0, 385, 0, 512);
      botWash.addColorStop(0, 'rgba(15, 15, 15, 0)');
      botWash.addColorStop(1, 'rgba(15, 15, 15, 0.65)');
      ctx.fillStyle = botWash;
      ctx.fillRect(0, 385, 512, 127);

      // Irregular hand-drawn dry-brush hatch marks
      for (let i = 0; i < 240; i++) {
        const x = (i * 67) % 512;
        const y = (i * 113) % 512;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(16, 16, 16, 0.22)' : 'rgba(245, 245, 245, 0.14)';
        ctx.fillRect(x, y, 2, 18 + (i % 42));
      }
    } else if (kind === 'stone') {
      // Watercolor sumi-e ink-wash blotches matching the misty hills in the backdrop art
      for (let i = 0; i < 85; i++) {
        const cx = (i * 97 + 23) % 512;
        const cy = (i * 151 + 41) % 512;
        const rad = 26 + (i % 68);
        const blotch = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
        const dark = i % 2 === 0;
        blotch.addColorStop(0, dark ? 'rgba(20, 20, 20, 0.38)' : 'rgba(246, 246, 246, 0.34)');
        blotch.addColorStop(0.65, dark ? 'rgba(20, 20, 20, 0.14)' : 'rgba(246, 246, 246, 0.12)');
        blotch.addColorStop(1, 'rgba(128, 128, 128, 0)');
        ctx.fillStyle = blotch;
        ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
      }

      // Expressive dry-brush chisel strokes across stone planes
      for (let i = 0; i < 460; i++) {
        const x = (i * 73) % 512;
        const y = (i * 137) % 512;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(18, 18, 18, 0.25)' : 'rgba(245, 245, 245, 0.16)';
        ctx.fillRect(x, y, 8 + (i % 20), 1.6);
      }
    } else {
      // Handmade washi paper fiber texture for gold leaf, rope, and shide streamers
      ctx.fillStyle = '#c4c4c4';
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 420; i++) {
        const x = (i * 83) % 512;
        const y = (i * 149) % 512;
        const len = 10 + (i % 26);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.24)' : 'rgba(40, 40, 40, 0.14)';
        ctx.fillRect(x, y, len, 1.5);
      }
    }

    // Fine organic handmade paper grain across all textures
    for (let i = 0; i < 1200; i++) {
      const x = (i * 89 + 17) % 512;
      const y = (i * 173 + 31) % 512;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.1)' : 'rgba(18, 18, 18, 0.11)';
      ctx.fillRect(x, y, 2, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(kind === 'stone' ? 2 : 1, kind === 'stone' ? 2 : 1);
  tex.anisotropy = anisotropy;
  return tex;
}

interface SumiWashPaletteStop {
  shadow: THREE.Color;
  mid: THREE.Color;
  highlight: THREE.Color;
  rim: THREE.Color;
}

/**
 * Custom GLSL Sumi-e Japanese Ink-Wash ShaderMaterial.
 * Renders 3D geometry with hand-brushed watercolor tonal steps, dry-brush grain breakup,
 * moonlit/washi edge rim highlights, and sumi-ink edge darkening — matching the sakura scroll art.
 */
function createSumiWashMaterial(
  initial: SumiWashPaletteStop,
  brushTex: THREE.Texture,
  options?: {
    rimStrength?: number;
    inkEdgeStrength?: number;
    uvScale?: number;
    mistFadeBottom?: boolean;
  },
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uShadowColor: { value: initial.shadow.clone() },
      uMidColor: { value: initial.mid.clone() },
      uHighlightColor: { value: initial.highlight.clone() },
      uRimColor: { value: initial.rim.clone() },
      uLightDir: { value: new THREE.Vector3(0.45, 0.72, 0.55).normalize() },
      uBrushTex: { value: brushTex },
      uUvScale: { value: options?.uvScale ?? 1.0 },
      uRimStrength: { value: options?.rimStrength ?? 0.62 },
      uInkEdgeStrength: { value: options?.inkEdgeStrength ?? 0.52 },
      uMistFade: { value: options?.mistFadeBottom ? 1.0 : 0.0 },
    },
    vertexShader: `
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPosition.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vec4 mvPosition = viewMatrix * worldPosition;
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uShadowColor;
      uniform vec3 uMidColor;
      uniform vec3 uHighlightColor;
      uniform vec3 uRimColor;
      uniform vec3 uLightDir;
      uniform sampler2D uBrushTex;
      uniform float uUvScale;
      uniform float uRimStrength;
      uniform float uInkEdgeStrength;
      uniform float uMistFade;

      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(vViewDir);
        vec3 L = normalize(uLightDir);

        // Sample procedural sumi dry-brush & washi paper tooth
        float brush = texture2D(uBrushTex, vUv * uUvScale).r;
        float worldPaper = texture2D(uBrushTex, vWorldPos.xy * 0.42 + vWorldPos.zy * 0.25).r;
        float texFactor = mix(brush, worldPaper, 0.35);

        // Painterly ink-wash luminance modulated by dry-brush texture (no plastic specular)
        float ndl = dot(N, L) * 0.5 + 0.5;
        float washTone = ndl * 0.72 + (texFactor - 0.5) * 0.42;

        // Softly stepped woodblock / sumi-e tonal bands (shadow -> mid pigment -> parchment wash)
        float bandMid = smoothstep(0.24, 0.50, washTone);
        float bandHigh = smoothstep(0.58, 0.84, washTone);

        vec3 col = mix(uShadowColor, uMidColor, bandMid);
        col = mix(col, uHighlightColor, bandHigh * 0.72);

        // Dry-brush paper grain modulation directly on pigment
        col *= (0.91 + texFactor * 0.18);

        // View-dependent calligraphic edge treatment:
        // Lit silhouettes get warm moonlit/washi brush highlights; shadow edges deepen into sumi ink
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.15);
        float litMask = smoothstep(-0.1, 0.55, dot(N, L));
        col = mix(col, uRimColor, fresnel * litMask * uRimStrength);
        col = mix(col, uShadowColor * 0.55, fresnel * (1.0 - litMask) * uInkEdgeStrength);

        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
    transparent: false,
  });
}

function lerpSumiWashMaterial(
  mat: THREE.ShaderMaterial,
  target: SumiWashPaletteStop,
  alpha: number,
): void {
  (mat.uniforms.uShadowColor.value as THREE.Color).lerp(target.shadow, alpha);
  (mat.uniforms.uMidColor.value as THREE.Color).lerp(target.mid, alpha);
  (mat.uniforms.uHighlightColor.value as THREE.Color).lerp(target.highlight, alpha);
  (mat.uniforms.uRimColor.value as THREE.Color).lerp(target.rim, alpha);
}

/**
 * Inverted-hull Sumi-e ink calligraphy outline shader with organic hand-drawn brush pressure.
 */
function createSumiOutlineMaterial(
  colorHex: number,
  thickness: number,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uThickness: { value: thickness },
      uOpacity: { value: 0.92 },
    },
    vertexShader: `
      uniform float uThickness;
      void main() {
        float brushPressure = 0.78 + 0.36 * sin(position.y * 4.8 + position.x * 3.3 + position.z * 2.1);
        vec3 displaced = position + normal * (uThickness * brushPressure);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      void main() {
        gl_FragColor = vec4(uColor, uOpacity);
        #include <colorspace_fragment>
      }
    `,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: true,
  });
}

function createInkMistShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
    grad.addColorStop(0, 'rgba(12, 11, 10, 0.55)');
    grad.addColorStop(0.45, 'rgba(18, 16, 15, 0.25)');
    grad.addColorStop(0.78, 'rgba(24, 22, 20, 0.08)');
    grad.addColorStop(1, 'rgba(24, 22, 20, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCrestPlaqueTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Aged sumi-e ink wood tablet matching the hand-painted scroll
    ctx.fillStyle = '#181513';
    ctx.fillRect(0, 0, 256, 384);

    // Subtle dry-brush vertical cedar grain
    for (let i = 0; i < 64; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(235, 222, 194, 0.05)' : 'rgba(8, 7, 6, 0.16)';
      ctx.fillRect(i * 4, 0, 2, 384);
    }

    // Double aged parchment & muted vermilion border
    ctx.strokeStyle = '#B89B62';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, 220, 348);

    ctx.strokeStyle = '#9D4635';
    ctx.lineWidth = 3;
    ctx.strokeRect(30, 30, 196, 324);

    // Hand-brushed Torii emblem in warm moonlit parchment cream
    ctx.strokeStyle = '#E8D8B2';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(54, 92);
    ctx.quadraticCurveTo(128, 122, 202, 92);
    ctx.moveTo(72, 138);
    ctx.lineTo(184, 138);
    ctx.moveTo(92, 112);
    ctx.lineTo(86, 290);
    ctx.moveTo(164, 112);
    ctx.lineTo(170, 290);
    ctx.moveTo(128, 138);
    ctx.lineTo(128, 220);
    ctx.stroke();

    // Subtle traditional Hanko cinnabar seal stamp
    ctx.fillStyle = '#B84B37';
    ctx.fillRect(109, 246, 38, 38);
    ctx.strokeStyle = '#181513';
    ctx.lineWidth = 3;
    ctx.strokeRect(115, 252, 26, 26);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

/**
 * Builds an expressive sweeping Myojin-style upturned Torii eave (Kasagi / Shimaki / Nuki)
 * with poetic hand-inked sori wing-tips matching classic sumi-e & ukiyo-e shrine prints.
 */
function buildCurvedBeamGeometry(
  width: number,
  height: number,
  depth: number,
  lift: number,
  endTaper = 0.89,
): THREE.ExtrudeGeometry {
  const half = width / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-half, lift);
  shape.bezierCurveTo(-half * 0.54, 0.01, half * 0.54, 0.01, half, lift);
  shape.lineTo(half * endTaper, lift - height * 0.9);
  shape.bezierCurveTo(
    half * 0.46,
    -height - 0.05,
    -half * 0.46,
    -height - 0.05,
    -half * endTaper,
    lift - height * 0.9,
  );
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
    curveSegments: 32,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

/**
 * Builds a traditional folded zig-zag Shide (sacred washi paper lightning streamer)
 * hung from the Torii's Shimenawa rope.
 */
function createShideGeometry(): THREE.ShapeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.04, 0.0);
  s.lineTo(0.04, 0.0);
  s.lineTo(0.07, -0.14);
  s.lineTo(0.01, -0.14);
  s.lineTo(0.08, -0.30);
  s.lineTo(-0.01, -0.30);
  s.lineTo(0.04, -0.44);
  s.lineTo(-0.06, -0.42);
  s.lineTo(-0.02, -0.26);
  s.lineTo(-0.08, -0.26);
  s.lineTo(-0.02, -0.12);
  s.lineTo(-0.07, -0.12);
  s.closePath();
  return new THREE.ShapeGeometry(s);
}

function addInkLinework(
  mesh: THREE.Mesh,
  outlineMat: THREE.Material,
  edgeLineMat?: THREE.LineBasicMaterial,
  edgeThresholdDeg = 28,
): void {
  const outlineMesh = new THREE.Mesh(mesh.geometry, outlineMat);
  outlineMesh.renderOrder = 0;
  mesh.add(outlineMesh);

  if (edgeLineMat) {
    const edges = new THREE.EdgesGeometry(mesh.geometry, edgeThresholdDeg);
    const lines = new THREE.LineSegments(edges, edgeLineMat);
    mesh.add(lines);
  }
}

function buildInkStoneLantern(
  stoneMat: THREE.Material,
  goldMat: THREE.Material,
  emberMat: THREE.Material,
  shadowMat: THREE.Material,
  outlineMat: THREE.Material,
  edgeLineMat: THREE.LineBasicMaterial,
): THREE.Group {
  const lantern = new THREE.Group();

  // Soft watercolor ground shadow
  const shadowDisc = new THREE.Mesh(new THREE.CircleGeometry(0.74, 24), shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.012;
  lantern.add(shadowDisc);

  // Sculpted natural stone plinth
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.14, 7), stoneMat);
  plinth.position.y = 0.06;
  addInkLinework(plinth, outlineMat);
  lantern.add(plinth);

  // Hexagonal base (Kiso)
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 0.22, 6), stoneMat);
  base.position.y = 0.23;
  addInkLinework(base, outlineMat, edgeLineMat, 30);
  lantern.add(base);

  // Tapered carved stone shaft (Sao)
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.145, 0.78, 8), stoneMat);
  shaft.position.y = 0.72;
  addInkLinework(shaft, outlineMat);
  lantern.add(shaft);

  // Middle lotus platform (Chudai)
  const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.2, 0.18, 6), stoneMat);
  mid.position.y = 1.18;
  addInkLinework(mid, outlineMat, edgeLineMat, 30);
  lantern.add(mid);

  // Warm moonlit washi-paper firebox core
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.34, 6), emberMat);
  core.position.y = 1.44;
  lantern.add(core);

  // Stone firebox frame struts
  const strutGeo = new THREE.BoxGeometry(0.052, 0.36, 0.052);
  const strutOffsets: Array<[number, number]> = [
    [-0.165, -0.165],
    [0.165, -0.165],
    [-0.165, 0.165],
    [0.165, 0.165],
  ];
  for (const [sx, sz] of strutOffsets) {
    const strut = new THREE.Mesh(strutGeo, stoneMat);
    strut.position.set(sx, 1.44, sz);
    addInkLinework(strut, outlineMat);
    lantern.add(strut);
  }

  // Sweeping upturned pagoda stone roof (Kasa)
  const roofProfile = [
    new THREE.Vector2(0.01, 0.41),
    new THREE.Vector2(0.13, 0.27),
    new THREE.Vector2(0.34, 0.12),
    new THREE.Vector2(0.54, 0.06),
    new THREE.Vector2(0.57, 0.01),
    new THREE.Vector2(0.26, -0.02),
  ];
  const roof = new THREE.Mesh(new THREE.LatheGeometry(roofProfile, 6), stoneMat);
  roof.position.y = 1.62;
  addInkLinework(roof, outlineMat, edgeLineMat, 26);
  lantern.add(roof);

  // Sacred jewel finial (Hoju)
  const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.082, 1), goldMat);
  finial.position.y = 2.06;
  addInkLinework(finial, outlineMat);
  lantern.add(finial);

  return lantern;
}

function createSakuraPetalGeometry(): THREE.ShapeGeometry {
  const petal = new THREE.Shape();
  petal.moveTo(0, -0.056);
  petal.bezierCurveTo(0.052, -0.032, 0.062, 0.032, 0.02, 0.066);
  petal.lineTo(0, 0.044);
  petal.lineTo(-0.02, 0.066);
  petal.bezierCurveTo(-0.062, 0.032, -0.052, -0.032, 0, -0.056);
  return new THREE.ShapeGeometry(petal, 8);
}

export function ShrineScene({
  theme,
  getIntroElapsedMs,
  entranceInstant = false,
}: ShrineSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef<ThemeMode>(theme);
  const getIntroElapsedMsRef = useRef<(() => number) | undefined>(getIntroElapsedMs);
  const entranceInstantRef = useRef<boolean>(entranceInstant);
  const syncThemeRef = useRef<((nextTheme: ThemeMode) => void) | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useLayoutEffect(() => {
    themeRef.current = theme;
    syncThemeRef.current?.(theme);
  }, [theme]);

  useEffect(() => {
    getIntroElapsedMsRef.current = getIntroElapsedMs;
  }, [getIntroElapsedMs]);

  useEffect(() => {
    entranceInstantRef.current = entranceInstant;
  }, [entranceInstant]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: true,
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = null;

    const startImmediatelySettled =
      entranceInstantRef.current || prefersReducedMotion;
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    const isNarrow = width < 768;
    const restingZ = SANCTUARY_CAMERA.position[2] + (isNarrow ? 3.8 : 0);
    const initProgress = startImmediatelySettled ? 1 : 0;
    const initZ =
      ENTRANCE_START_CAMERA.zStart +
      (restingZ - ENTRANCE_START_CAMERA.zStart) * initProgress;
    const initY =
      ENTRANCE_START_CAMERA.y +
      (SANCTUARY_CAMERA.position[1] - ENTRANCE_START_CAMERA.y) * initProgress;
    const initLookY =
      ENTRANCE_START_CAMERA.lookAtY +
      (SANCTUARY_CAMERA.lookAt[1] - ENTRANCE_START_CAMERA.lookAtY) * initProgress;
    camera.position.set(SANCTUARY_CAMERA.position[0], initY, initZ);
    camera.lookAt(
      SANCTUARY_CAMERA.lookAt[0],
      initLookY,
      initZ - restingZ,
    );

    // Procedural Japanese sumi-e dry-brush & washi paper maps
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const timberBrushTex = createSumiBrushTexture('timber', maxAnisotropy);
    const stoneBrushTex = createSumiBrushTexture('stone', maxAnisotropy);
    const washiBrushTex = createSumiBrushTexture('washi', maxAnisotropy);
    const inkShadowTex = createInkMistShadowTexture();
    const crestTex = createCrestPlaqueTexture(maxAnisotropy);

    // Exact Scroll-Matched Sumi-e Palettes (true sRGB) sampled from sakura_backdrop_dark & sakura_backdrop_light
    const darkScroll = {
      // Nocturnal ink-washed weathered cinnabar timber bathed in crescent-moon cream light
      timber: {
        shadow: new THREE.Color('#170e0d'),
        mid: new THREE.Color('#5a2219'),
        highlight: new THREE.Color('#964a38'),
        rim: new THREE.Color('#e2d2ae'),
      },
      // Sumi-e charcoal branches & roof ink wash (matches the dark sakura trunks)
      roof: {
        shadow: new THREE.Color('#0a0909'),
        mid: new THREE.Color('#1f1c19'),
        highlight: new THREE.Color('#565048'),
        rim: new THREE.Color('#dccba6'),
      },
      // Moody ink-wash river stone (matches the misty hills & riverbank at bottom of scroll)
      stone: {
        shadow: new THREE.Color('#161413'),
        mid: new THREE.Color('#3b3731'),
        highlight: new THREE.Color('#7a7265'),
        rim: new THREE.Color('#c8bc9f'),
      },
      // Antique crescent-moon gold parchment
      gold: {
        shadow: new THREE.Color('#4a391e'),
        mid: new THREE.Color('#c8a45c'),
        highlight: new THREE.Color('#eddcae'),
        rim: new THREE.Color('#f7ecd2'),
      },
      // Woven straw shimenawa rope
      rope: {
        shadow: new THREE.Color('#332b20'),
        mid: new THREE.Color('#907d5d'),
        highlight: new THREE.Color('#d6c5a0'),
        rim: new THREE.Color('#f0e4c8'),
      },
      // Folded washi shide streamers
      shide: {
        shadow: new THREE.Color('#786f5e'),
        mid: new THREE.Color('#d8ccb2'),
        highlight: new THREE.Color('#f1e7cf'),
        rim: new THREE.Color('#fbf5e6'),
      },
      lanternPaper: new THREE.Color('#f4e3b8'),
      inkOutline: new THREE.Color('#090808'),
      edgeInk: new THREE.Color('#141210'),
      petalPrimary: new THREE.Color('#f2e6cb'),
      petalSecondary: new THREE.Color('#e2bea2'),
    };

    const lightScroll = {
      // Mineral coral-terracotta woodblock pigment matching the blossoms in sakura_backdrop_light
      timber: {
        shadow: new THREE.Color('#783324'),
        mid: new THREE.Color('#c75c41'),
        highlight: new THREE.Color('#e39c80'),
        rim: new THREE.Color('#f7efe0'),
      },
      // Hand-inked sumi charcoal roof matching the dark painted sakura branches
      roof: {
        shadow: new THREE.Color('#131110'),
        mid: new THREE.Color('#2d2925'),
        highlight: new THREE.Color('#6a645b'),
        rim: new THREE.Color('#d2cabd'),
      },
      // Soft misty watercolor grey stone matching the clouds at the base of the scroll
      stone: {
        shadow: new THREE.Color('#5a544c'),
        mid: new THREE.Color('#979084'),
        highlight: new THREE.Color('#d3ccc0'),
        rim: new THREE.Color('#f3ede1'),
      },
      // Muted woodblock ochre gold
      gold: {
        shadow: new THREE.Color('#6e5428'),
        mid: new THREE.Color('#caa45a'),
        highlight: new THREE.Color('#eeddaa'),
        rim: new THREE.Color('#faf3df'),
      },
      rope: {
        shadow: new THREE.Color('#5c503e'),
        mid: new THREE.Color('#b4a17e'),
        highlight: new THREE.Color('#e8dcc2'),
        rim: new THREE.Color('#f7f1e3'),
      },
      shide: {
        shadow: new THREE.Color('#b2aa9b'),
        mid: new THREE.Color('#f0e9da'),
        highlight: new THREE.Color('#fbf7ee'),
        rim: new THREE.Color('#ffffff'),
      },
      lanternPaper: new THREE.Color('#f6eed8'),
      inkOutline: new THREE.Color('#1a1715'),
      edgeInk: new THREE.Color('#24201d'),
      petalPrimary: new THREE.Color('#d95b3c'),
      petalSecondary: new THREE.Color('#f5efe0'),
    };

    const initialDark = themeRef.current === 'dark';
    const initPal = initialDark ? darkScroll : lightScroll;

    // 1. Custom Sumi-e Ink-Wash Materials (zero plastic shine, pure painterly woodblock ink & paper)
    const toriiTimberMat = createSumiWashMaterial(initPal.timber, timberBrushTex, {
      rimStrength: 0.62,
      inkEdgeStrength: 0.56,
      uvScale: 1.0,
    });
    const sumiRoofMat = createSumiWashMaterial(initPal.roof, timberBrushTex, {
      rimStrength: 0.58,
      inkEdgeStrength: 0.5,
      uvScale: 1.15,
    });
    const inkStoneMat = createSumiWashMaterial(initPal.stone, stoneBrushTex, {
      rimStrength: 0.52,
      inkEdgeStrength: 0.48,
      uvScale: 1.35,
    });
    const groundStoneMat = createSumiWashMaterial(initPal.stone, stoneBrushTex, {
      rimStrength: 0.45,
      inkEdgeStrength: 0.44,
      uvScale: 1.4,
      mistFadeBottom: true,
    });
    const scrollGoldMat = createSumiWashMaterial(initPal.gold, washiBrushTex, {
      rimStrength: 0.65,
      inkEdgeStrength: 0.35,
      uvScale: 1.2,
    });
    const ropeMat = createSumiWashMaterial(initPal.rope, washiBrushTex, {
      rimStrength: 0.45,
      inkEdgeStrength: 0.45,
      uvScale: 2.0,
    });
    const shideMat = createSumiWashMaterial(initPal.shide, washiBrushTex, {
      rimStrength: 0.35,
      inkEdgeStrength: 0.35,
      uvScale: 1.0,
    });
    shideMat.side = THREE.DoubleSide;

    const lanternPaperMat = new THREE.MeshBasicMaterial({
      color: initPal.lanternPaper.clone(),
    });
    const plaqueFaceMat = new THREE.MeshBasicMaterial({
      map: crestTex,
    });

    // Organic Sumi-e Hand-Inked Outlines & Selective Architectural Crease Ink
    const boldOutlineMat = createSumiOutlineMaterial(initPal.inkOutline.getHex(), 0.028);
    const fineOutlineMat = createSumiOutlineMaterial(initPal.inkOutline.getHex(), 0.017);
    const edgeInkMat = new THREE.LineBasicMaterial({
      color: initPal.edgeInk.clone(),
      transparent: true,
      opacity: 0.62,
    });
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: inkShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: initialDark ? 0.42 : 0.24,
    });

    const sanctuaryGroup = new THREE.Group();
    sanctuaryGroup.position.set(0, -0.45, 0);
    scene.add(sanctuaryGroup);

    // 1. Lightweight Ink-Wash Stepping-Stone Sanctuary Path (no heavy dark disc blocking the painted river!)
    const stoneStepSpecs: Array<{ x: number; z: number; rx: number; rz: number; rot: number }> = [
      { x: -0.14, z: -2.2, rx: 0.56, rz: 0.42, rot: 0.25 },
      { x: 0.16, z: -1.15, rx: 0.62, rz: 0.46, rot: -0.18 },
      { x: -0.06, z: 0.0, rx: 0.72, rz: 0.52, rot: 0.08 },
      { x: 0.14, z: 1.15, rx: 0.66, rz: 0.48, rot: -0.22 },
      { x: -0.12, z: 2.25, rx: 0.6, rz: 0.44, rot: 0.3 },
    ];
    const baseStepGeo = new THREE.CylinderGeometry(0.92, 1.0, 0.12, 9);
    for (const s of stoneStepSpecs) {
      const stepShadow = new THREE.Mesh(new THREE.CircleGeometry(0.82, 18), contactShadowMat);
      stepShadow.rotation.x = -Math.PI / 2;
      stepShadow.position.set(s.x, 0.008, s.z);
      stepShadow.scale.set(s.rx * 1.18, s.rz * 1.18, 1);
      sanctuaryGroup.add(stepShadow);

      const step = new THREE.Mesh(baseStepGeo, groundStoneMat);
      step.position.set(s.x, 0.04, s.z);
      step.scale.set(s.rx, 1, s.rz);
      step.rotation.y = s.rot;
      addInkLinework(step, fineOutlineMat);
      sanctuaryGroup.add(step);
    }

    // 2. Sculpted Multi-Part Sumi-e Myojin Torii Gate
    const toriiGroup = new THREE.Group();
    sanctuaryGroup.add(toriiGroup);

    const pillarX = 1.66;
    const pillarHeight = 4.42;
    const pillarGeo = new THREE.CylinderGeometry(0.175, 0.24, pillarHeight, 20);
    const collarGeo = new THREE.CylinderGeometry(0.27, 0.32, 0.58, 16);
    const footingGeo = new THREE.CylinderGeometry(0.42, 0.54, 0.24, 9);
    const rockBaseGeo = new THREE.CylinderGeometry(0.68, 0.88, 0.28, 8);
    const daiwaGeo = new THREE.CylinderGeometry(0.225, 0.21, 0.16, 16);
    const wedgeGeo = new THREE.BoxGeometry(0.25, 0.22, 0.36);

    [-pillarX, pillarX].forEach((xPos, idx) => {
      // Soft watercolor shadow beneath each pillar boulder
      const pShadow = new THREE.Mesh(new THREE.CircleGeometry(1.15, 22), contactShadowMat);
      pShadow.rotation.x = -Math.PI / 2;
      pShadow.position.set(xPos, 0.008, 0);
      toriiGroup.add(pShadow);

      // Organic weathered boulder mound grounding each pillar cleanly into the painted hills
      const rockMound = new THREE.Mesh(rockBaseGeo, groundStoneMat);
      rockMound.position.set(xPos, -0.05, 0);
      rockMound.rotation.y = idx === 0 ? 0.4 : -0.5;
      addInkLinework(rockMound, fineOutlineMat);
      toriiGroup.add(rockMound);

      // Carved stone footing (Kamebara)
      const footing = new THREE.Mesh(footingGeo, inkStoneMat);
      footing.position.set(xPos, 0.14, 0);
      addInkLinework(footing, fineOutlineMat, edgeInkMat, 32);
      toriiGroup.add(footing);

      // Protective charred sumi collar (Nemaki)
      const collar = new THREE.Mesh(collarGeo, sumiRoofMat);
      collar.position.set(xPos, 0.52, 0);
      addInkLinework(collar, boldOutlineMat, edgeInkMat, 32);
      toriiGroup.add(collar);

      // Main tapered ink-washed Torii pillar (Hashira) with graceful inward cant
      const pillar = new THREE.Mesh(pillarGeo, toriiTimberMat);
      pillar.position.set(xPos * 0.985, pillarHeight / 2 + 0.16, 0);
      pillar.rotation.z = xPos < 0 ? -0.03 : 0.03;
      addInkLinework(pillar, boldOutlineMat);
      toriiGroup.add(pillar);

      // Upper sumi ring collar (Daiwa) + antique gold leaf trim band
      const daiwa = new THREE.Mesh(daiwaGeo, sumiRoofMat);
      daiwa.position.set(xPos * 0.935, 4.32, 0);
      addInkLinework(daiwa, fineOutlineMat, edgeInkMat, 30);
      toriiGroup.add(daiwa);

      const capRing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.218, 0.218, 0.08, 20),
        scrollGoldMat,
      );
      capRing.position.set(xPos * 0.942, 4.16, 0);
      addInkLinework(capRing, fineOutlineMat);
      toriiGroup.add(capRing);

      // Lock wedges (Kusabi) at Nuki tie-beam joint
      const wedge = new THREE.Mesh(wedgeGeo, sumiRoofMat);
      wedge.position.set(xPos * 0.958, 3.6, 0);
      addInkLinework(wedge, fineOutlineMat, edgeInkMat, 25);
      toriiGroup.add(wedge);
    });

    // Gently upturned lower tie-beam (Nuki) with poetic brush-tapered protruding ends
    const nukiGeo = buildCurvedBeamGeometry(4.78, 0.24, 0.22, 0.12, 0.95);
    const nukiMesh = new THREE.Mesh(nukiGeo, toriiTimberMat);
    nukiMesh.position.set(0, 3.68, 0);
    addInkLinework(nukiMesh, boldOutlineMat, edgeInkMat, 24);
    toriiGroup.add(nukiMesh);

    // Sweeping Myojin upper tie-beam (Shimaki)
    const shimakiGeo = buildCurvedBeamGeometry(5.38, 0.27, 0.34, 0.52, 0.9);
    const shimakiMesh = new THREE.Mesh(shimakiGeo, toriiTimberMat);
    shimakiMesh.position.set(0, 4.52, 0);
    addInkLinework(shimakiMesh, boldOutlineMat, edgeInkMat, 24);
    toriiGroup.add(shimakiMesh);

    // Dramatic sweeping Sumi-e charcoal cedar roof beam (Kasagi) with poetic upturned wing-tips
    const kasagiGeo = buildCurvedBeamGeometry(5.96, 0.25, 0.48, 0.68, 0.88);
    const kasagiMesh = new THREE.Mesh(kasagiGeo, sumiRoofMat);
    kasagiMesh.position.set(0, 4.78, 0);
    addInkLinework(kasagiMesh, boldOutlineMat, edgeInkMat, 24);
    toriiGroup.add(kasagiMesh);

    // Delicate antique gold scroll ridge accent crowning the Kasagi curve
    const ridgeGeo = buildCurvedBeamGeometry(5.68, 0.06, 0.14, 0.64, 0.92);
    const ridgeMesh = new THREE.Mesh(ridgeGeo, scrollGoldMat);
    ridgeMesh.position.set(0, 4.89, 0);
    addInkLinework(ridgeMesh, fineOutlineMat);
    toriiGroup.add(ridgeMesh);

    // Central strut (Gakuzuka) & hand-inked shrine tablet (Gaku)
    const gakuzuka = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.76, 0.2), sumiRoofMat);
    gakuzuka.position.set(0, 4.04, 0);
    addInkLinework(gakuzuka, fineOutlineMat);
    toriiGroup.add(gakuzuka);

    const plaqueFrame = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.82, 0.14), sumiRoofMat);
    plaqueFrame.position.set(0, 4.04, 0.14);
    addInkLinework(plaqueFrame, fineOutlineMat, edgeInkMat, 24);
    toriiGroup.add(plaqueFrame);

    const plaqueFace = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.72), plaqueFaceMat);
    plaqueFace.position.set(0, 4.04, 0.215);
    toriiGroup.add(plaqueFace);

    // 3. Sacred Shimenawa Twisted Rope & Swaying Shide Washi Paper Streamers under Nuki Beam
    const ropeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.42, 3.44, 0.11),
      new THREE.Vector3(-0.74, 3.24, 0.14),
      new THREE.Vector3(0.0, 3.16, 0.15),
      new THREE.Vector3(0.74, 3.24, 0.14),
      new THREE.Vector3(1.42, 3.44, 0.11),
    ]);
    const ropeGeo = new THREE.TubeGeometry(ropeCurve, 28, 0.055, 8, false);
    // Taper rope naturally thicker in center, sleeker toward pillar knots
    const ropePos = ropeGeo.attributes.position;
    const tempV = new THREE.Vector3();
    for (let i = 0; i < ropePos.count; i++) {
      tempV.fromBufferAttribute(ropePos, i);
      const tNorm = Math.min(1, Math.abs(tempV.x) / 1.42);
      const u = Math.min(1, Math.max(0, 0.5 + (tempV.x / 1.42) * 0.5));
      const centerCurvePoint = ropeCurve.getPoint(u);
      const bulge = 1.45 - tNorm * 0.82;
      tempV.sub(centerCurvePoint).multiplyScalar(bulge).add(centerCurvePoint);
      ropePos.setXYZ(i, tempV.x, tempV.y, tempV.z);
    }
    ropeGeo.computeVertexNormals();
    const ropeMesh = new THREE.Mesh(ropeGeo, ropeMat);
    addInkLinework(ropeMesh, fineOutlineMat);
    toriiGroup.add(ropeMesh);

    const shideGeo = createShideGeometry();
    const shideMeshes: Array<{
      mesh: THREE.Mesh;
      phase: number;
      physics: RibbonPhysicsState;
    }> = [];
    [-0.96, -0.34, 0.34, 0.96].forEach((sx, idx) => {
      const curveT = 0.5 + (sx / 1.42) * 0.5;
      const anchor = ropeCurve.getPoint(curveT);
      const shide = new THREE.Mesh(shideGeo, shideMat);
      shide.position.set(anchor.x, anchor.y - 0.03, anchor.z + 0.02);
      addInkLinework(shide, fineOutlineMat, edgeInkMat, 10);
      toriiGroup.add(shide);
      shideMeshes.push({
        mesh: shide,
        phase: idx * 1.35,
        physics: { angleZ: 0, velZ: 0, angleX: 0, velX: 0, hoverEnergy: 0 },
      });
    });

    // 4. Twin Ink-Washed Stone Toro Lanterns framing the sanctuary path
    const leftLantern = buildInkStoneLantern(
      inkStoneMat,
      scrollGoldMat,
      lanternPaperMat,
      contactShadowMat,
      fineOutlineMat,
      edgeInkMat,
    );
    leftLantern.position.set(-2.92, -0.02, 1.45);
    sanctuaryGroup.add(leftLantern);

    const rightLantern = buildInkStoneLantern(
      inkStoneMat,
      scrollGoldMat,
      lanternPaperMat,
      contactShadowMat,
      fineOutlineMat,
      edgeInkMat,
    );
    rightLantern.position.set(2.92, -0.02, 1.45);
    sanctuaryGroup.add(rightLantern);

    // 5. 80 Instanced Matte Ink-Painted Sakura Petals harmonized with the active scroll
    const scratchObj = new THREE.Object3D();
    const scratchColor = new THREE.Color();
    const PETAL_COUNT = 80;
    const petalGeo = createSakuraPetalGeometry();
    const petalMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
    });
    const petalMesh = new THREE.InstancedMesh(petalGeo, petalMat, PETAL_COUNT);
    petalMesh.frustumCulled = false;

    const petalMeta = Array.from({ length: PETAL_COUNT }, (_, i) => {
      const startX = -8.2 + ((i * 47) % 164) * 0.1;
      const startY = 0.3 + ((i * 61) % 100) * 0.06;
      const startZ = -3.8 + ((i * 29) % 68) * 0.1;
      const fallSpeed = 0.2 + ((i * 19) % 100) * 0.0026;
      const driftSpeed = 0.32 + ((i * 23) % 100) * 0.0028;
      const swayPhase = i * 0.77;
      const scale = 0.78 + ((i * 17) % 100) * 0.0068;
      const blend = (i % 4) / 3;
      return { startX, startY, startZ, fallSpeed, driftSpeed, swayPhase, scale, blend };
    });

    const applyPetalThemeColors = (primary: THREE.Color, secondary: THREE.Color) => {
      for (let i = 0; i < PETAL_COUNT; i++) {
        scratchColor.copy(primary).lerp(secondary, petalMeta[i].blend);
        petalMesh.setColorAt(i, scratchColor);
      }
      if (petalMesh.instanceColor) petalMesh.instanceColor.needsUpdate = true;
    };

    for (let i = 0; i < PETAL_COUNT; i++) {
      const p = petalMeta[i];
      scratchObj.position.set(p.startX, p.startY, p.startZ);
      scratchObj.rotation.set(p.swayPhase, p.swayPhase * 0.6, p.swayPhase * 0.3);
      scratchObj.scale.setScalar(p.scale);
      scratchObj.updateMatrix();
      petalMesh.setMatrixAt(i, scratchObj.matrix);
    }
    petalMesh.instanceMatrix.needsUpdate = true;
    applyPetalThemeColors(initPal.petalPrimary, initPal.petalSecondary);
    sanctuaryGroup.add(petalMesh);

    let appliedPetalTheme: ThemeMode = themeRef.current;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Cursor tracking for arch ribbons only (camera & Torii angle stay completely still)
    const pointerState = { x: 0, y: 0, vx: 0, vy: 0, active: false };
    const ribbonWorldPos = new THREE.Vector3();
    const currentLookAt = new THREE.Vector3(...SANCTUARY_CAMERA.lookAt);

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const w = rect.width || window.innerWidth;
      const h = rect.height || window.innerHeight;
      const nextX = ((e.clientX - rect.left) / w) * 2 - 1;
      const nextY = -((e.clientY - rect.top) / h) * 2 + 1;
      if (pointerState.active) {
        pointerState.vx += Math.max(-0.25, Math.min(0.25, nextX - pointerState.x));
        pointerState.vy += Math.max(-0.25, Math.min(0.25, nextY - pointerState.y));
      }
      pointerState.x = nextX;
      pointerState.y = nextY;
      pointerState.active = true;
    };
    const handlePointerLeave = () => {
      pointerState.active = false;
      pointerState.vx = 0;
      pointerState.vy = 0;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    const handleResize = () => {
      if (!container) return;
      const nextW = container.clientWidth || window.innerWidth;
      const nextH = container.clientHeight || window.innerHeight;
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      sanctuaryGroup.position.x = 0;
      sanctuaryGroup.rotation.y = 0;
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setWebglUnavailable(true);
    };
    const handleContextRestored = () => {
      setWebglUnavailable(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    let isInView = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 },
    );
    observer.observe(container);

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsedSim = 0;
    let entranceSettled = startImmediatelySettled;

    function applyThemeSnapshot(nextTheme: ThemeMode, lerpAmount: number) {
      const isDarkTheme = nextTheme === 'dark';
      const pal = isDarkTheme ? darkScroll : lightScroll;

      lerpSumiWashMaterial(toriiTimberMat, pal.timber, lerpAmount);
      lerpSumiWashMaterial(sumiRoofMat, pal.roof, lerpAmount);
      lerpSumiWashMaterial(inkStoneMat, pal.stone, lerpAmount);
      lerpSumiWashMaterial(groundStoneMat, pal.stone, lerpAmount);
      lerpSumiWashMaterial(scrollGoldMat, pal.gold, lerpAmount);
      lerpSumiWashMaterial(ropeMat, pal.rope, lerpAmount);
      lerpSumiWashMaterial(shideMat, pal.shide, lerpAmount);

      lanternPaperMat.color.lerp(pal.lanternPaper, lerpAmount);
      edgeInkMat.color.lerp(pal.edgeInk, lerpAmount);
      (boldOutlineMat.uniforms.uColor.value as THREE.Color).lerp(pal.inkOutline, lerpAmount);
      (fineOutlineMat.uniforms.uColor.value as THREE.Color).lerp(pal.inkOutline, lerpAmount);
      contactShadowMat.opacity +=
        ((isDarkTheme ? 0.42 : 0.24) - contactShadowMat.opacity) * lerpAmount;

      if (appliedPetalTheme !== nextTheme) {
        appliedPetalTheme = nextTheme;
        applyPetalThemeColors(pal.petalPrimary, pal.petalSecondary);
      }
    }

    syncThemeRef.current = (nextTheme: ThemeMode) => {
      if (disposed) return;
      applyThemeSnapshot(nextTheme, 1);
      renderer.render(scene, camera);
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        let polls = 0;
        const poll = () => {
          if (disposed) return;
          polls += 1;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED && polls < 10) {
            frameId = window.setTimeout(poll, 8);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 8);
      } else {
        frameId = window.setTimeout(cb, 90);
      }
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (isInView) {
        if (!prefersReducedMotion) {
          elapsedSim += dt;
        }

        // Reverse-drone camera glide driven by shared master clock; once settled, camera stays still on cursor move
        const mobilePullback = window.innerWidth < 768 ? 3.8 : 0;
        const restingZ = SANCTUARY_CAMERA.position[2] + mobilePullback;

        if ((entranceInstantRef.current || prefersReducedMotion) && !entranceSettled) {
          camera.fov = 40;
          camera.updateProjectionMatrix();
          camera.position.set(
            SANCTUARY_CAMERA.position[0],
            SANCTUARY_CAMERA.position[1],
            restingZ,
          );
          currentLookAt.set(
            SANCTUARY_CAMERA.lookAt[0],
            SANCTUARY_CAMERA.lookAt[1],
            SANCTUARY_CAMERA.lookAt[2],
          );
          camera.lookAt(currentLookAt);
          entranceSettled = true;
        } else if (!entranceSettled && getIntroElapsedMsRef.current) {
          const choreo = computeIntroChoreography(getIntroElapsedMsRef.current());
          const u = choreo.cameraProgress;

          const camZ =
            ENTRANCE_START_CAMERA.zStart +
            (restingZ - ENTRANCE_START_CAMERA.zStart) * u;
          const camY =
            ENTRANCE_START_CAMERA.y +
            (SANCTUARY_CAMERA.position[1] - ENTRANCE_START_CAMERA.y) * u;
          const lookY =
            ENTRANCE_START_CAMERA.lookAtY +
            (SANCTUARY_CAMERA.lookAt[1] - ENTRANCE_START_CAMERA.lookAtY) * u;
          const lookZ = camZ - restingZ;

          camera.position.set(SANCTUARY_CAMERA.position[0], camY, camZ);
          currentLookAt.set(SANCTUARY_CAMERA.lookAt[0], lookY, lookZ);
          camera.lookAt(currentLookAt);

          if (choreo.settled) {
            entranceSettled = true;
          }
        } else if (!entranceSettled) {
          entranceSettled = true;
        }

        if (entranceSettled) {
          if (Math.abs(camera.fov - 40) > 0.002) {
            camera.fov = 40;
            camera.updateProjectionMatrix();
          }
          camera.position.set(
            SANCTUARY_CAMERA.position[0],
            SANCTUARY_CAMERA.position[1],
            restingZ,
          );
          currentLookAt.set(
            SANCTUARY_CAMERA.lookAt[0],
            SANCTUARY_CAMERA.lookAt[1],
            SANCTUARY_CAMERA.lookAt[2],
          );
          camera.lookAt(currentLookAt);
        }

        // Harmonize all sumi-e ink-wash pigments with active Dark/Bright scroll art
        const themeLerp = isSoftwareGl ? 1 : 1 - Math.exp(-6.0 * dt);
        applyThemeSnapshot(themeRef.current, themeLerp);

        // Keep the 3D Torii arch completely stationary while shide ribbons flutter interactively under the cursor
        sanctuaryGroup.rotation.y = 0;
        sanctuaryGroup.updateMatrixWorld();
        const cursorActiveForRibbons = entranceSettled && pointerState.active;

        for (const item of shideMeshes) {
          // Project ribbon midpoint (-0.22m below anchor) into viewport NDC for accurate hover tracking
          ribbonWorldPos.set(
            item.mesh.position.x,
            item.mesh.position.y - 0.22,
            item.mesh.position.z,
          );
          toriiGroup.localToWorld(ribbonWorldPos);
          ribbonWorldPos.project(camera);

          item.physics = stepRibbonPhysics(item.physics, {
            dt,
            elapsedSec: elapsedSim,
            phase: item.phase,
            cursorDxNdc: pointerState.x - ribbonWorldPos.x,
            cursorDyNdc: pointerState.y - ribbonWorldPos.y,
            cursorVelXNdc: pointerState.vx,
            cursorVelYNdc: pointerState.vy,
            cursorActive: cursorActiveForRibbons,
          });
          item.mesh.rotation.z = item.physics.angleZ;
          item.mesh.rotation.x = item.physics.angleX;
        }

        // Consume pointer sweep velocity once per simulation step
        pointerState.vx *= 0.35;
        pointerState.vy *= 0.35;

        // Animate drifting ink-painted sakura petals with zero allocations
        for (let i = 0; i < PETAL_COUNT; i++) {
          const p = petalMeta[i];
          const ySpan = 6.2;
          const y =
            ((p.startY - elapsedSim * p.fallSpeed) % ySpan + ySpan) % ySpan + 0.15;
          const xSpan = 16.4;
          const x =
            (((p.startX +
              elapsedSim * p.driftSpeed +
              Math.sin(elapsedSim * 1.05 + p.swayPhase) * 0.5 +
              8.2) %
              xSpan +
              xSpan) %
              xSpan) -
            8.2;
          const z = p.startZ + Math.cos(elapsedSim * 0.8 + p.swayPhase) * 0.32;
          scratchObj.position.set(x, y, z);
          scratchObj.rotation.set(
            p.swayPhase + elapsedSim * 1.1,
            p.swayPhase * 0.7 + elapsedSim * 0.85,
            Math.sin(elapsedSim * 1.3 + p.swayPhase) * 0.75,
          );
          scratchObj.scale.setScalar(p.scale);
          scratchObj.updateMatrix();
          petalMesh.setMatrixAt(i, scratchObj.matrix);
        }
        petalMesh.instanceMatrix.needsUpdate = true;

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    renderer.render(scene, camera);
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      syncThemeRef.current = null;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      observer.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((mat) => mat.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });

      timberBrushTex.dispose();
      stoneBrushTex.dispose();
      washiBrushTex.dispose();
      inkShadowTex.dispose();
      crestTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div
        data-testid="shrine-fallback"
        className="pointer-events-none absolute inset-0"
      />
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="shrine-3d-canvas"
      className="absolute inset-0 h-full w-full"
    />
  );
}
