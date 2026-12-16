# MOIDEV — Full UI & UX Design Modification Specification (`modification.md`)

## 1. Directive & Clean-Slate Overhaul
This document specifies the complete removal of any prior UI/UX scaffolding and the architecture of a new React + TypeScript + Tailwind CSS + Three.js studio web application for **MOIDEV**. Every surface, typographic decision, interaction pattern, and 3D scene element obeys a disciplined mythical Japanese aesthetic inspired by *Sumi-e* ink brushwork, *Shintō* Torii architecture, and contemporary Kyoto digital craftsmanship.

---

## 2. Strict 3-Color Mythical Japanese Palette (60-30-10 System)
The entire interface—including DOM surfaces, typography, borders, SVG emblems, fluid cursor ink, and Three.js 3D lighting/materials—is strictly restricted to **three mythical Japanese base hues** (with controlled opacity/luminance steps derived solely from these three colors):

| Role | Token Name | Hex Value | Distribution | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Canvas (Sumi Ink)** | `--color-sumi` | `#0B0A09` | **60%** | Primary viewport background, 3D obsidian mirror horizon, surface grounding, deep shadow depths. |
| **Structure (Washi Ivory)** | `--color-washi` | `#EFE6D5` | **30%** | Primary & secondary typography, hairline structural dividers (`#EFE6D5/14`), carved sanctuary stonework, subtle scroll track. |
| **Sacred Accent (Torii Vermilion)** | `--color-vermilion` | `#C83E2B` | **10%** | Primary CTA fills, active vertical progress rail, hanko seal emblem, lacquer Torii gate beams, focus outlines, fluid cursor ribbon highlights. |

### Contrast & Legibility Guarantees
- Primary Washi text (`#EFE6D5`) on Sumi Obsidian (`#0B0A09`): **15.4:1** (exceeds WCAG AAA).
- Washi CTA text (`#EFE6D5`) on Torii Vermilion (`#C83E2B`): **4.9:1** (meets WCAG AA).
- No semantic state relies solely on hue; all validation states, filters, and active sections pair vermilion indicators with explicit textual labels.

---

## 3. Mythical Japanese-Style English Typography (2+1 Font Rule)
Standard sans-serif defaults are discarded in favor of calligraphic English letterforms crafted by Japanese type foundries:

1. **Display & Headings (`Yuji Syuku`)**: Brush-tapered Latin glyphs with authentic Japanese calligraphy weight contrast and organic terminals—used for the `MOIDEV` wordmark, hero headline, and chapter titles.
2. **Editorial Prose (`Shippori Mincho`)**: High-legibility Mincho serif with sculpted Japanese woodblock proportions—used for studio manifesto, case study narratives, navigation, and form labels.
3. **Coding Preloader & Indices (`JetBrains Mono`)**: Used strictly for the opening programming-text sequence (`Hello World`, `const realm = ...`) and tabular numeric indices (`tabular-nums`).

---

## 4. Signature Interaction Architecture

### 4.1 Synchronized Coding-to-Logo Preloader (`LoadingScreen.tsx`)
- **Phase 1 — Code Cadence**: Rapid, rhythmic cycling through canonical programming phrases (`Hello World`, `fmt.Println("Awaken")`, `const sanctuary = forge()`, `0x4D 0x4F 0x49`, `render(spirit, canvas)`).
- **Phase 2 — Hanko Seal & MOIDEV Reveal**: The coding cursor settles as a vermilion seal border draws around the calligraphic `MOIDEV` logotype.
- **Phase 3 — Synced Landing Handoff**: The preloader curtain lifts upward using compositor-only `transform` and `opacity` choreography synchronized with the landing hero entrance and live Three.js sanctuary reveal. Supports `?autostart=1` and a keyboard-accessible `Skip Intro` button.

### 4.2 Custom Vertical Side Progress Bar (`SideProgressBar.tsx`)
- Native browser scrollbars are suppressed (`scrollbar-width: none`, `::-webkit-scrollbar { display: none }`) while maintaining full native wheel, touch, and keyboard scrolling.
- Fixed along the right viewport edge, a vertical hairline Washi rail tracks exact scroll completion (`0%`–`100%`) using GPU-accelerated `scaleY` transforms in Torii Vermilion.
- Five interactive chapter waypoints (`01 Sanctuary`, `02 About Us`, `03 Our Works`, `04 Craft`, `05 Contact`) highlight dynamically as sections intersect the viewport and smoothly scroll on click.

### 4.3 Fluid Cursor Hover (`FluidCursor.tsx`)
- Dedicated full-viewport `<canvas>` layer (`pointer-events: none`, automatically disabled on touch/coarse pointers and `prefers-reduced-motion`).
- Implements a multi-node spring-damped fluid ink ribbon and expanding vermilion ripple halo that reacts to pointer velocity and magnetically frames interactive elements (`a`, `button`, `[data-cursor="magnetic"]`).

### 4.4 Three.js 3D Mythical Sanctuary (`ShrineScene.tsx`)
- Full-bleed WebGL canvas mounted inside an isolated `useRef` container behind the Hero Sanctuary DOM overlay.
- **Composite Multi-Part Procedural Architecture**:
  - **Grand Torii Gate (`THREE.Group`, 9 parts)**: Curved beveled *Kasagi* top lintel (`ExtrudeGeometry`), *Shimaki* under-beam, *Nuki* tie-beam with *Kusabi* wedges, twin tapered *Hashira* pillars, basalt *Nemaki* base collars, and carved central *Gakuzuka* tablet.
  - **Floating Basalt Island & Sanctuary Dais (`THREE.Group`, 6 parts)**: Tapered rock underside, stepped circular *LatheGeometry* platform, concentric obsidian ripple rings, and radial contact shadow grounding.
  - **Twin Stone *Tōrō* Lanterns (`THREE.Group`, 7 parts each)**: Base plinth, carved shaft, glowing vermilion firebox core, curved pagoda roof, and *Hōju* lotus finial.
  - **64 Instanced Spirit Embers (`THREE.InstancedMesh`)**: Drifting Washi and Vermilion particles with per-instance scale and tint variation.
- **Studio PBR Pipeline**: `ACESFilmicToneMapping`, `SRGBColorSpace`, `RoomEnvironment` PMREM reflections, procedural `CanvasTexture` wood-lacquer and basalt bump maps, warm key light paired with cool `HemisphereLight`, and horizon-matched `FogExp2`.
- **Collapsible Bottom Camera Dock**: Compact single-row dock pinned at bottom center with 3 smooth exponentially damped camera presets (`Sanctuary`, `Gate Detail`, `Twilight Orbit`), orbit pause/resume, and a `Hide Controls` collapse toggle (solid `rgba(11, 10, 9, 0.9)` backing without `backdrop-filter` over WebGL).

---

## 5. Page Information Architecture & Sections
1. **Top Navigation Bar (3-Zone Contract)**:
   - Left: Single-line `MOIDEV` wordmark.
   - Center: Four single-line text links (`Sanctuary`, `About Us`, `Our Works`, `Craft`).
   - Right: Single primary vermilion CTA (`Start a Project`).
2. **Hero Sanctuary (`#sanctuary`)**: Full-bleed interactive 3D Torii shrine, mythical English headline, concise studio proposition, primary `Explore Our Works` action, and collapsible 3D camera dock.
3. **About Us (`#about`)**: Studio philosophy ("Forged in Ink, Engineered in Code"), architectural Kyoto studio visual, and three concrete quantified proof metrics adjacent to the narrative.
4. **Our Works (`#works`)**: Interactive discipline filter tabs (`All Works`, `3D & WebGL`, `Brand Systems`, `Interactive Web`), asymmetric 2-column editorial showcase grid of four case studies, and an accessible Case Study Detail Modal with full project breakdown.
5. **Our Craft (`#craft`)**: Four numbered studio capabilities (`01.`–`04.`) with interactive chapter expansion and an attributable client testimonial placed directly beside the claims.
6. **Commission / Contact (`#contact`) & Quiet Footer**: Validated inquiry form (name, email, discipline selection, project brief) with inline error reporting and confirmation receipt state, followed by a quiet minimalist footer.

---

## 6. React Project Architecture
```text
/
├── index.html                      # Fonts (Yuji Syuku, Shippori Mincho, JetBrains Mono) & SEO meta
├── modification.md                 # Complete UI/UX design specification (this document)
├── src/
│   ├── index.css                   # Strict 3-color Tailwind v4 theme & scrollbar replacement
│   ├── main.tsx                    # React 19 entry point
│   ├── App.tsx                     # Root choreography, scroll tracking, section assembly
│   ├── data/
│   │   └── studioData.ts           # Deterministic studio works, metrics, capabilities, testimonials
│   ├── utils/
│   │   ├── studioLogic.ts          # Pure scroll, preloader, filter, and form validation logic
│   │   └── studioLogic.test.ts     # Node test suite verifying all core pure logic
│   └── components/
│       ├── LoadingScreen.tsx       # Coding phrase cadence -> synced MOIDEV logo reveal
│       ├── FluidCursor.tsx         # Spring-damped fluid ink & vermilion hover canvas
│       ├── SideProgressBar.tsx     # Custom vertical right-edge progress rail & chapter nav
│       ├── TopNav.tsx              # Strict 3-zone header + mobile drawer
│       ├── ShrineScene.tsx         # Three.js procedural PBR Japanese Torii sanctuary
│       ├── HeroSection.tsx         # Full-bleed landing sanctuary + collapsible 3D dock
│       ├── AboutSection.tsx        # Studio philosophy, photography, quantified proof
│       ├── WorksSection.tsx        # Filterable asymmetric case studies + detail modal
│       ├── CraftSection.tsx        # Interactive capability chapters + attributable proof
│       └── ContactSection.tsx      # Validated project inquiry form + quiet footer
```
