# Browser Designs

An independent collection of 45 interactive interface studies: editorial websites, illustrated forms, motion experiments, mobile flows, and creative tools. Each study has its own visual identity; navigation, accessibility primitives, state handling, and quality checks are shared.

These are frontend demos. Authentication, mailing lists, orders, and marketing workflows run as local previews unless an explicit integration callback is supplied. The planner, wellness journal, robot projects, field notes, print recipes, sample bag, speaker notes, and operations workspace use validated browser storage. Image processing and exports happen locally; Print Studio uses a cancellable worker where OffscreenCanvas is available.

The design index offers grid and list views, search, category and activity filters, and a saved shortlist. Bookmarks stay in local storage. Filters and layout survive navigation within the app and reset on reload. **Surprise me** opens a random matching study.

Open **Component library** for live examples and local source downloads. Open **Design review** for the per-study checklist, notes and before/after captures. The Motion Library playground is at `#/originkit`. See the [foundations review](docs/FOUNDATIONS_REVIEW.md) and [component copy guide](docs/COMPONENTS.md).

See the [design review](docs/DESIGN_REVIEW.md) for before-and-after captures, measurements and five proposed directions. [Ink Route](docs/ink-route.html) is an offline color and poster prototype. Open the HTML file directly in a browser. It remains separate from the 45 gallery routes.

## Development

Use Node 22 and pnpm 9.15.0 (pinned in `packageManager`).

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Open **http://127.0.0.1:5182/ui-designs/**. Routes use hash history for static hosting. The `/ui-designs/` base is intentional; asset URLs must go through `getAssetUrl`.

```sh
pnpm check             # TypeScript, ESLint, regression tests, production build
pnpm format:check      # Consistent source formatting
pnpm format            # Apply formatting
pnpm --filter @browser-designs/web preview
```

## Browser verification

Start the dev server, then:

```sh
pnpm exec playwright install chromium
pnpm verify:exhibits      # eight Three.js studies, controls, pixels and downloads
pnpm verify:demos         # 45 demos + homepage at desktop and phone widths
pnpm verify:gallery       # Layouts, bookmarks, touch, field controls, original artwork
pnpm verify:interactions  # Forms, variants, storage, downloads, dialogs, navigation
pnpm verify:refinements   # Editor project round trips, operations workflows, WCAG checks
pnpm verify:orrery        # SVG scroll choreography, still mode, export, accessibility
pnpm review:capture       # Refresh the after images from the running local server
pnpm previews             # Regenerate 480 px and 960 px WebP previews
pnpm browser:check       # Start a preview server and test the production build
```

`BASE_URL` overrides the server URL. `CHROMIUM_PATH` can select an existing browser binary. `REPORT_PATH` overrides the route report location (default `/tmp/browser-designs-verification.json`). `FULL_MATRIX=1` adds a tablet viewport. `NORMAL_MOTION=1` enables animation. `BROWSER=firefox` selects Firefox after `pnpm exec playwright install firefox`. The route suite checks uncaught errors, missing images, error fallbacks, and horizontal page overflow. Set `AUDIT_A11Y=1 FULL_MATRIX=1 pnpm verify:demos` for axe checks across desktop, tablet and phone layouts. The interaction suite checks meaningful flows and nonempty downloaded files. It uses temporary browser storage and sample form data.

## Structure

- `apps/web/src/data/demos.ts`: typed catalogue consumed by the homepage and router. Add entries here and a lazy component mapping in `router.tsx`.
- `components/gallery`: shared navigation, cards, and gallery styles. Previews live in `public/previews`.
- `components/ui`: buttons, sliders, native dialogs, presentation controls, workflow previews, and graphics fallback boundaries.
- `features`: isolated demos and their CSS Modules. A shared component should describe behavior; brand styling stays inside its feature.
- `hooks/useStoredState.ts` and `useStoredHistory.ts`: validated persistence, bounded undo/redo, and a usable fallback when storage is blocked.
- `lib/animation.ts`: shared offscreen, background-tab, reduced-motion, and cleanup behavior.
- `features/operations`: Relay, a complete local operations workflow with filters, sorting, bulk updates, notes, assignment, CSV export, and derived workload metrics.
- `lib`: base-aware asset paths, canvas helpers, and export lifecycle helpers.
- `tests`: regression coverage for route registration, search, invalid stored data, failed callbacks, onboarding, and image processing.

### Motion and graphics

Respect reduced motion and clean up timers, observers, animation frames, and graphics resources. The motion library mounts experiments near the viewport and offers pause/replay controls. Three.js loads with the relevant routes; its vendor chunk remains relatively large, but is not required by the homepage.

Wet Paint is an isolated second Vite entry (`wet-paint.html`) inside an iframe. Its existing imperative engine owns its document, CSS, listeners, and WebGL lifecycle. This prevents global styles from breaking the gallery and disposes the engine on navigation. **The retained engine is a documented legacy TypeScript/lint exception**, not a fully typed React implementation. The scroll-scrub engine is also retained behind a typed adapter for future video use; the current Elsewhere study uses local landscape imagery.

See [the demo quality standard](docs/DEMO_STANDARD.md) for the reusable patterns and review checklist.

### Orrery: an asset-free scroll study

`features/orrery` contains a three-act SVG instrument: counter-rotating scales, an exploded view, and a drawn constellation. Motion is derived from scroll position, so reversing scroll reverses the sequence without timers or accumulated state. `scene.ts` keeps geometry and readable transition colors separate from the SVG and page layout. The demo uses existing Framer Motion, system fonts, and authored SVG; no new dependencies or artwork are required. It includes chapter navigation, still/reduced-motion modes, and export of the current SVG plate. Browser tests also run with the shared app shell’s external fonts blocked.

## Reusing a study

Copy its component, CSS Module, local assets, and imported helpers. Keep accessible labels, focus states, native validation, error feedback, and reduced-motion behavior intact. Illustrated forms accept typed asynchronous callbacks: resolving `false` or rejecting shows an error; an absent callback announces a local preview. Connect and test real backend services before using these forms as production authentication or subscription flows.

CI runs formatting, lint, typecheck, tests, and build on pull requests. Deployment uses the pinned toolchain and a frozen lockfile. CI also runs the Chromium browser suites against the production build. The flagship workflow suite includes automated WCAG 2.0/2.1 AA checks. Firefox route checks are also available locally; automated checks are not an accessibility certification.

## References

See [REFERENCES.md](REFERENCES.md) for preserved inspiration sources and their verification status. Brand-inspired studies are independent concepts. Existing artwork and reference files are retained; review their provenance and usage rights before publishing them as a commercial product.

### Four more motion exhibits

- **Paper Worlds** (`#/paper-worlds`): layered SVG terrain, parallax travel, and day-to-night lighting.
- **Precision** (`#/precision`): a lifting watch dial, counter-rotating gears, and exploded assembly.
- **Chromatic** (`#/chromatic`): prism refraction, interference waves, and an adjustable light angle.
- **Metamorphosis** (`#/metamorphosis`): 3,000 canvas particles moving continuously between typography, fabric, and architecture.

All artwork is generated in code. No new dependencies, downloaded artwork, or remote assets are required by these studies. The exhibits share native scroll navigation, chapter snapshots for reduced motion, pause/resume, and the existing animation lifecycle for offscreen and hidden-tab suspension. Each renderer and its geometry remain separate. `pnpm verify:motion` checks all four across desktop, mobile, short-screen, normal/reduced-motion, keyboard, and accessibility scenarios. Set `BROWSER=firefox` for Firefox, or `CAPTURE_SHOTS=1` to save chapter screenshots under `/tmp`.

### Three.js website experiments

- **Luma Objects** (`#/luma-objects`) is a procedural product showroom with three finishes, adjustable lighting, saved design specifications, and PNG views.
- **Archipelago** (`#/archipelago`) generates a miniature island with moving water/clouds, reproducible terrain seeds, tide controls, and daylight/evening lighting.
- **Resonance** (`#/resonance`) animates 625 instanced metallic columns through Wave, Ripple, and Helix patterns.

These routes use the existing Three.js 0.185.1 dependency. Models, materials, terrain, water shaders, and lighting are authored in code; no downloaded models, HDRs, or textures are required. `RoomEnvironment` is imported from the existing MIT-licensed Three.js package. GitHub research, exact revisions, licenses, and adoption decisions are in `REFERENCES.md`.

The shared viewer caps pixel ratio, suspends rendering offscreen/in hidden tabs, respects reduced motion, supports horizontal drag plus keyboard-accessible rotation buttons, exports PNGs, disposes owned GPU resources, and offers recovery after context loss. Vertical touch scrolling remains available. WebGL 2 is required for live 3D; an explicit fallback leaves the page and design details usable when unavailable. Browser emulation verifies responsive layouts and interaction, not physical mobile GPU performance.

Run `pnpm verify:spatial` for pixel-level rendering, control effects, exports, lifecycle, recovery, fallback, and accessibility checks. Set `BROWSER=firefox` to use Firefox and `CAPTURE_SHOTS=1` for review screenshots. The existing production browser check includes this suite.

### Eight more interactive worlds

Start with [The Apartment](apps/web/src/features/exhibits/Apartment.tsx) or use After Hours to enter any of the other 44 designs. See the [illustrated field guide](docs/THREE_STUDIES.md) for routes, interaction checks and implementation notes. These studies extend the same viewer as Luma Objects, Archipelago and Resonance. Gravity Department loads the Rapier physics engine when its route is requested.

### Loom Room

Open `#/loom-room` to design a four-shaft weaving sample. Choose a weave and yarn palette, then change individual crossings in the tie-up to see their effect across the cloth. Download the result as a 960 × 768 PNG. The Canvas 2D renderer redraws when the draft changes. The interaction suite checks keyboard edits, reversibility, weave selection, and export.

### Soundprint and Transit Desk

- **Soundprint** (`#/soundprint`) turns a phrase of up to 16 notes into a two-ink harmonic poster. Play the phrase, freeze it during playback to keep the passage so far, choose inks, and download the print.
- **Transit Desk** (`#/transit-desk`) runs a fictional observing shift from 20:00 to 04:00. Scrub the sky, pick a target and exposure, and reserve telescope time. The horizon, existing bookings, and end of shift constrain reservations. The plan is saved in the browser.

The gallery uses system fonts. Inter, Manrope and JetBrains Mono are self-hosted Latin variable fonts loaded when matching text needs them. Font source versions and hashes are in `REFERENCES.md`. The production browser suite checks font requests and exercises both demos with keyboard and emulated touch input.
