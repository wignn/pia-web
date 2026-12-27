# Design System Specification (`design.md`)

> Measured visual/DOM specification captured with `antislop-pixel` from `https://www.unicorn.studio/?ref=saaspo.com` and adapted as the redesign direction for **PIA (`pia.orpia.my.id`)** by Orpia Labs. Unmeasured values are omitted rather than guessed.

## 1. Source & Canvas
- **Mode:** Link capture (`capture.py` + `spec.py`)
- **Source:** `https://www.unicorn.studio/?ref=saaspo.com`
- **Viewport:** `1520x848` CSS px @ `dsf 1.5` (full page `1520x12157` CSS px, `1942` elements, `23` stylesheets)
- **Visual note:** Interactive WebGL canvas frames rendered as solid dark stage boxes in headless capture; structural layout, surface contrast, typography, spacing, borders, shadows, and control styling are measured directly from computed DOM styles and verified against `crop-hero.png`, `crop-mid.png`, and `crop-bottom.png`.

## 2. Measured CSS Tokens (`:root`)
```css
:root {
  --color-bg: #181818;
  --color-surface-1: #242424;
  --color-surface-2: #101010;
  --color-surface-3: #8c8c8c;
  --color-surface-4: rgba(255, 255, 255, 0.7);
  --color-surface-5: #614fb3;
  --color-text: #dfdfdf;
  --color-text-2: #8c8c8c;
  --color-text-3: #9c9c9c;
  --color-text-4: #888888;
  --color-border: color(srgb 0.162196 0.162196 0.162196);
  --color-border-2: rgba(255, 255, 255, 0.14);
  --color-border-3: #343434;
  --color-accent: #614fb3;
  --font-body: Inter, -apple-system, BlinkMacSystemFont, sans-serif;
  --font-display: "Unicorn Facet", Inter, sans-serif;
  --font-mono: "JetBrains Mono", monospace;
  --text-h1: 54.8px;
  --text-h2: 44px;
  --text-h3: 16px;
  --text-body: 16px;
  --leading-body: 24px;
  --radius-sm: 2px;
  --radius-md: 2.5px;
  --radius-lg: 3px;
  --radius-xl: 4px;
  --radius-pill: 50%;
  --space-gap-1: 1px;
  --space-gap-2: 4px;
  --space-gap-3: 5px;
  --space-gap-4: 6px;
  --space-gap-5: 8px;
  --shadow-1: rgb(52, 52, 52) 0px -1px 0px 0px inset;
  --shadow-2: rgba(0, 0, 0, 0.25) 0px 3px 6px 0px, rgb(36, 36, 36) 0px -1px 0px 0px;
  --shadow-3: rgba(0, 0, 0, 0.2) 0px 1px 2px 0px, rgba(0, 0, 0, 0.15) 0px 2px 5px 0px;
}
```

## 3. Color Palette (Measured)
| Role | Observed Count | Value |
|---|---|---|
| Surface / Fill | 53x | `#242424` |
| Surface / Fill | 34x | `#181818` |
| Surface / Fill | 24x | `#101010` |
| Surface / Fill | 10x | `#8c8c8c` |
| Surface / Fill | 9x | `rgba(255, 255, 255, 0.7)` |
| Surface / Fill | 6x | `#614fb3` |
| Surface / Fill (primary CTA) | 5x | `#fcfeff` |
| Surface / Fill | 5x | `#454545` |
| Surface / Fill | 4x | `#6b6b6b` |
| Surface / Fill | 3x | `#343434` |
| Ink / Text | 106x | `#8c8c8c` |
| Ink / Text | 73x | `#dfdfdf` |
| Ink / Text | 47x | `#9c9c9c` |
| Ink / Text | 14x | `#888888` |
| Ink / Text | 14x | `#6f6f6f` |
| Ink / Text (on light CTA) | 9x | `#181818` |
| Ink / Text (accent text) | 7x | `#ab8ff1` |
| Border | 36x | `color(srgb 0.162196 0.162196 0.162196)` (`~#292929`) |
| Border | 28x | `rgba(255, 255, 255, 0.14)` |
| Border | 16x | `#343434` |
| Border | 16x | `#242424` |
| Border | 6x | `#6f6f6f` |

## 4. Typography (Measured)
**Loaded / Detected Fonts:** `Faculty Glyphic (400)`, `Unicorn Facet (400)`, `Inter (400, 500, 600, 700)`, `UnicornFlareGeometric-Regular`

| Element | Font Size | Weight | Line Height | Letter Spacing | Count |
|---|---|---|---|---|---|
| `<a>` | `14px` | `400` | `normal` | `-0.16px` | 24 |
| `<span>` | `12px` | `400` | `16.8px` | `-0.16px` | 18 |
| `<span>` | `11px` | `400` | `normal` | `-0.16px` | 13 |
| `<span>` | `12px` | `400` | `14.4px` | `-0.16px` | 12 |
| `<a>` | `12px` | `600` | `normal` | `-0.12px` | 11 |
| `<span>` | `12px` | `400` | `19.2px` | `-0.16px` | 10 |
| `<h3>` | `16px` | `500` | `24px` | `-0.16px` | 10 |
| `<p>` | `16px` | `400` | `24px` | `-0.16px` | 9 |
| `<button>` | `13px` | `400` | `18px` | `normal` | 8 |
| `<span>` | `16px` | `500` | `23.2px` | `-0.16px` | 7 |

## 5. Layout, Radii, Elevation & Rhythm (Measured)
- **Border Radii:** `4px` (63x), `3px` (62x), `2px` (43x), `5px` (35x), `6px` (20x), `8px` (17x), `2.5px` (15x), `50%` (10x)
- **Flex/Grid Gaps:** `8px` (39x), `6px` (29x), `5px` (21x), `12px` (16x), `4px` (15x), `1px` (9x), `10px` (7x), `normal 64px` (5x)
- **Box Shadows:**
  - (24x) `rgb(52, 52, 52) 0px -1px 0px 0px inset`
  - (11x) `rgba(0, 0, 0, 0.25) 0px 3px 6px 0px, rgb(36, 36, 36) 0px -1px 0px 0px`
  - (9x) `rgba(0, 0, 0, 0.2) 0px 1px 2px 0px, rgba(0, 0, 0, 0.15) 0px 2px 5px 0px`
  - (8x) `rgb(52, 52, 52) 0px 1px 0px 0px inset`
  - (6x) `rgb(52, 52, 52) 0px 0px 0px 1px inset`
  - (5x) `rgb(255, 255, 255) 0px 1px 0px 0px inset, rgba(255, 132, 158, 0.3) 0px -1px 0px 0px inset, rgba(5, 6, 10, 0.12) 0px 1px 3px 0px`

## 6. Redesign Direction for `pia.orpia.my.id` (Original Orpia Labs Adaptation)

To capture the precision dark-studio feel of the reference **without cloning `unicorn.studio`'s brand, ornate curly borders, or copy (`R-30`)**, adapt the measured system into an original **Orpia Labs Darkroom Studio** aesthetic for **`pia-web`**:

- **Declared Design Read & Dials:** Developer market-data SaaS and credential console for engineering teams, in a dark tactile precision-instrument studio language, dial **`ENERGY 3 / RHYTHM 3 / MOTION 2`**.
- **Color Palette (WCAG AA checked during build):**
  - Default **Dark Studio**: canvas `#101010` / `#181818`, panels `#1B1B1D` / `#242424`, primary ink `#DFDFDF`, secondary `#9C9C9C`, muted `#8C8C8C` (ensure `>= 4.5:1` against `#181818`/`#242424`), hairlines `#2E2E2E` / `#343434`, crisp alabaster primary CTA `#FCFEFF` with `#181818` ink.
  - Single deliberate accent: iris violet `#614FB3` (primary active highlight / focus / active studio node only, not scattered across every button) and `#AB8FF1` for accent text links.
  - Secondary **Light Mode toggle** (optional, confirm with user): architectural cool paper `#F5F5F3` canvas, `#FFFFFF` panels, `#181818` ink, `#555555` secondary, `#181818` primary CTA / `#FCFEFF` ink, `#5542A8` accent.
- **Typography:**
  - `Inter` (loaded via `next/font/google`) for display and UI with tight `-0.02em` tracking and **dual-tone section headlines** (`#DFDFDF` lead clause + `#8C8C8C` follow-up clause).
  - `JetBrains Mono` for endpoints, API key prefixes, scopes, quotas, JSON/SDK samples, and tabular metrics.
  - Avoid copying proprietary `Unicorn Facet` / `UnicornFlareGeometric` fonts.
- **Shape, Elevation & Signature Motif:**
  - Crisp hardware-sharp radii (`4px` controls, `6px` cards/inputs, `8px` outer studio frames) replacing the previous rounded pill/editorial aesthetic.
  - Subtle `1px` inset bevel shadows (`rgb(52,52,52) 0 -1px 0 inset`, `rgba(0,0,0,0.25) 0 3px 6px`) for tactile darkroom hardware buttons and control bars.
  - Replace `unicorn.studio`'s curly vintage borders with **Orpia Labs chamfered corner-tick hairline frames** inspired by the 45-degree chamfer inside the `OL` monogram.
- **Hero & Interactive Studio Sections:**
  1. **Compact Sticky Header:** Orpia Labs `OL` mark + `PIA`, right-aligned nav (`Platform`, `SDKs`, `Pricing`, `Docs`), crisp white `Console` primary button + dark bordered `Sign in` button + Light/Dark toggle.
  2. **Centered Dark-Studio Hero:** High-contrast serif/sans display lead + concise subcopy + primary white CTA (`Open Developer Console`) and quiet secondary action (`Read API Docs`), anchored by a **framed Interactive Studio Stage** (an authentic, interactive **PIA Workspace Mock-Free Inspector** switching between `Market Snapshot`, `WebSocket Ticket`, `Quota Headers`, and `Scoped Key` views using real endpoint schemas from `api-gateway` and `control-plane`).
  3. **Dual-Tone Interactive Parameters & SDK Band:** Left control rail mirroring the tactile slider/toggle studio aesthetic (language selector `TypeScript` / `Python` / `Rust`, endpoint selector, copy install/snippet) paired with a live code stage on the right.
  4. **Pricing Comparison Band:** Crisp dark framed tier ledger for `Free`, `Starter`, `Pro`, and `Enterprise` synced live from `/api/v1/plans`, keeping the honest admin-reviewed upgrade request model.
  5. **Full Developer Console (`/console`):** Same precision darkroom studio language applied cleanly to `AuthPanel`, `Overview` (quota bar + `UsageChart` + workspace readiness), `API Keys` CRUD modals, `Usage` (`14d`/`30d`/`90d`), `Plans`, and `Settings`, preserving every existing verified `/api/v1/*` flow and `44px` mobile tap targets.
- **Motion (`MOTION 2`):** Subtle scroll-free ambient polish on the hero studio stage (paused under `prefers-reduced-motion: reduce`), crisp tab/mode indicator transitions, and clean `:hover`/`:active` bevel feedback. Zero endless pulsing status dots.
