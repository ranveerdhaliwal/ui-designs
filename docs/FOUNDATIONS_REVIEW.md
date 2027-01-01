# Foundations review · 31 December 2026

This review starts at ui-designs PR #1, merge `6b452421796cf2eec6091df4ae731dd366f3d9bb`. The work stays in the isolated `codex/motion-review-foundations` worktree. Follow the [copy guide](COMPONENTS.md) for cross-app use and the [editor contract](EDITOR_QUALITY.md) for data recovery.

## Start here

- Open **Design review** in the gallery. Choose any of the 45 studies, a viewport and either the divider or side-by-side view. Arrow keys adjust the divider. The short study observation records a visual priority. Your own seven checks and notes start empty. Select Revise to flag a concern. Reviewed requires an explicit choice on every criterion with no outstanding revision. Export JSON before changing devices or if you see a save warning.
- Use **Component library** to inspect the 19 shared UI files, reusable hooks, motion code, gallery parts and complete study implementations. The full deck opens separately. Click a local import to follow it. Download the entry as text or collect the source set and import list as JSON.
- Open **Motion Library** at `#/originkit`. Match the spring and easing curves at quarter speed. Reverse in the middle of the motion and inspect the position and speed at the change of direction. Live code exports the displayed tuning and the solver. The speed, easing, spring and reduced-motion controls belong to the playground. The experiment grid has separate replay, pause and source controls. Compare two lets you mount any two examples together, including the same effect twice.

## What changed after PR #1

The unmodified merge passed the repository's standard checks. Additional failure tests caught stale writes, replacement of a value after a denied read and loss of the original malformed record on the first edit. The recovery path now copies the exact unreadable bytes, protects existing backups and refuses stale writes. When the write fails, the in-memory editor remains usable. localStorage cannot make a read and write atomic across tabs.

The notes button inherited square pagination geometry. The footer now sizes it independently and the notes view has a responsive inset, accessible contrast and fullscreen state. The editor suite checks actual downloaded text for two slides, a stale tab, reload and a simulated quota failure.

Two more regressions reproduced against the merge. Removing an item in the saved view left focus on the document. It now moves to the next bookmark, previous bookmark or empty-state action. Changing cameras moved a train vertically through the city. Separate surface and Metro models keep their track positions, including when the camera reverses before a transition finishes.

Control IDs are checked with the TypeScript parser. The check covers native controls, links, summaries, canvases and Motion buttons. The check counts declarations, not every possible runtime state. Reusable buttons opt out of unintended form submission. SectionLink now lets its host cancel navigation and transfers focus on activation.

## Visual evidence

The two capture sets contain the first viewport of each study at 1440 × 1000, 768 × 1024 and 390 × 844 CSS pixels. They omit the 48 px gallery bar. Desktop images are scaled to 960 px for storage. All captures use reduced motion and a clean browser context per width. First frames can differ with the time, randomized art, background loading or WebGL implementation. The gallery and review tools are outside the 45-study count.

**Small targets** counts top-document buttons, links, inputs, selects and textareas with a rendered width above 1 px and either dimension below 24 CSS pixels. Each measurement is taken in the study root and summed across the three widths. This quick geometry check excludes iframe internals, dialogs opened later and canvas hit regions. It does not establish accessibility conformance. The inspection covers all studies, including those where the visual direction was retained.

| Study | Small targets before → after | Decision and reuse notes |
| --- | ---: | --- |
| [The Apartment](../apps/web/public/review/after/the-apartment-1440.webp) | 0 → 0 | Keep the room framing. Added a direct selector for the project route in the drawer. |
| [Shadowplay](../apps/web/public/review/after/shadowplay-1440.webp) | 0 → 0 | Keep the separation of projected shape and scattered brass. Check alignment with the slider and the custom word path. |
| [Abyss](../apps/web/public/review/after/abyss-1440.webp) | 0 → 0 | Lift the copy above the centered bloom on portrait tablets. Verify depth jumps and torch separately. |
| [Chroma Glass](../apps/web/public/review/after/chroma-glass-1440.webp) | 3 → 0 | Enlarge the reset target. Preserve the material and light controls alongside the still life. |
| [Fold](../apps/web/public/review/after/fold-1440.webp) | 0 → 0 | Keep the paper silhouette at phone width. Exercise each fold state with and without motion. |
| [Gravity Department](../apps/web/public/review/after/gravity-department-1440.webp) | 0 → 0 | Give the parcel destination a stable control ID. Keep the physics engine lazy and verify reset after launch. |
| [Strata](../apps/web/public/review/after/strata-1440.webp) | 0 → 0 | Retain the cross-section view and the two independent terrain controls. |
| [After Hours](../apps/web/public/review/after/after-hours-1440.webp) | 0 → 0 | Separate Metro from the elevated train and identify project links inside the active district. |
| [Paper Worlds](../apps/web/public/review/after/paper-worlds-1440.webp) | 0 → 0 | Keep the paper layers and increase the shared fine-label sizes. Retain legibility through the scroll transition. |
| [Soundprint](../apps/web/public/review/after/soundprint-1440.webp) | 0 → 0 | Expose the print canvas to tests. Keep visual editing independent from audio playback. |
| [Neue Montreal](../apps/web/public/review/after/neue-1440.webp) | 0 → 0 | Keep the large lime headline and the strong transition into the artwork grid. |
| [Luma Objects](../apps/web/public/review/after/luma-objects-1440.webp) | 6 → 0 | Increase the specification link and slider areas while preserving the thin track. |
| [Archipelago](../apps/web/public/review/after/archipelago-1440.webp) | 3 → 0 | Increase the tide input area. Keep the day/night state and island silhouette visible together. |
| [Resonance](../apps/web/public/review/after/resonance-1440.webp) | 6 → 0 | Increase the brand and amplitude targets. Keep the still-frame wave readable. |
| [Transit Desk](../apps/web/public/review/after/transit-desk-1440.webp) | 0 → 0 | Keep the visibility strip next to the chart. Exercise adding a telescope shift and its time boundaries. |
| [Loom Room](../apps/web/public/review/after/loom-room-1440.webp) | 0 → 0 | Identify the woven canvas directly. Retain the large cloth sample above the controls on phones. |
| [Precision](../apps/web/public/review/after/precision-1440.webp) | 3 → 0 | Enlarge the brand target and small dial captions. Preserve the watch proportions. |
| [Chromatic](../apps/web/public/review/after/chromatic-1440.webp) | 3 → 0 | Give the beam a clear path past the headline and support text. Increase the incidence input area. |
| [Metamorphosis](../apps/web/public/review/after/metamorphosis-1440.webp) | 4 → 0 | Enlarge chapter controls and the tension input. Keep the visual contrast between type and particles. |
| [Orrery](../apps/web/public/review/after/orrery-1440.webp) | 0 → 0 | Identify the study disclosure and home link. Retain the fine orbital illustration. |
| [Relay Operations](../apps/web/public/review/after/operations-1440.webp) | 72 → 0 | Increase table type, selection areas, details buttons and legend actions. Preserve dense row context. |
| [Motion Studies](../apps/web/public/review/after/motionsites-1440.webp) | 0 → 0 | Identify illustration canvases, form actions and external navigation in the reusable studies. |
| [Dreamscapes](../apps/web/public/review/after/big-bold-hero-1440.webp) | 3 → 0 | Strengthen the mobile text scrim and enlarge the theme navigation action. |
| [Wet Paint](../apps/web/public/review/after/wet-paint-flow-1440.webp) | 0 → 0 | Constrain the root inside the iframe so the painting fits the desktop stage and the controls can scroll independently. |
| [Alethia Earth](../apps/web/public/review/after/alethia-1440.webp) | 39 → 0 | Give the monthly chart and field note targets more space and keep the label association. |
| [Eragon](../apps/web/public/review/after/eragon-1440.webp) | 13 → 0 | Enlarge document links and search hit areas. Test filtering with the phone keyboard. |
| [Connected Work](../apps/web/public/review/after/zapier-1440.webp) | 4 → 0 | Give the navigation links more vertical space and preserve the tilted workflow preview. |
| [Commerce Editions](../apps/web/public/review/after/shopify-1440.webp) | 0 → 0 | Retain the high-contrast cover and progression into the feature cards. |
| [Conversion](../apps/web/public/review/after/conversion-1440.webp) | 3 → 0 | Enlarge the header action and make the sample workflow safe inside another form. |
| [Aeterna](../apps/web/public/review/after/aeterna-1440.webp) | 9 → 0 | Enlarge collection filters and navigation. Preserve the print framing. |
| [Veloscope](../apps/web/public/review/after/veloscope-1440.webp) | 4 → 0 | Darken the top of the landscape for legible white navigation and increase link height. |
| [Content Architecture](../apps/web/public/review/after/content-architecture-1440.webp) | 12 → 0 | Increase contrast and usable link area where the navigation crosses the two backgrounds. |
| [Flying Papers](../apps/web/public/review/after/flying-papers-1440.webp) | 0 → 0 | Place the mascot in normal flow so it clears the final headline line on narrow and wide screens. |
| [Quasar](../apps/web/public/review/after/quasar-1440.webp) | 3 → 0 | Make room for the history toolbar, move the bright orb below the phone title and increase slider hit height. |
| [Motion Library](../apps/web/public/review/after/originkit-1440.webp) | 0 → 0 | Add tuning, comparison, discovery and source handoff. Repair particle cleanup, reel scrolling, cursor bounds, snowfall and carousel selection. |
| [Field Studies](../apps/web/public/review/after/origins-lab-1440.webp) | 3 → 0 | Improve density adjustment without changing the wire field or mode switch. |
| [Type Laboratory](../apps/web/public/review/after/effects-lab-1440.webp) | 12 → 0 | Enlarge the text presets and interval control. Preserve the live type specimen. |
| [Elsewhere](../apps/web/public/review/after/scroll-world-1440.webp) | 0 → 0 | Keep the headline over the dark foreground. Include the local scrub engine and declaration in source handoff. |
| [Pixel Dreams](../apps/web/public/review/after/pixel-dreams-1440.webp) | 0 → 0 | Identify the image download and preserve the single-column pixel crop. |
| [Editorial Decks](../apps/web/public/review/after/presentations-1440.webp) | 0 → 0 | Separate notes from numbered controls and verify keyboard use, recovery and export. |
| [Time, Well Spent](../apps/web/public/review/after/responsive-showcase-1440.webp) | 12 → 0 | Use larger button boxes around the small progress dots and increase the skip area. |
| [A Little Reset](../apps/web/public/review/after/wellness-app-1440.webp) | 0 → 0 | Give the start date, name and disclosure direct selectors. Preserve the compact check-in composition. |
| [Print Studio](../apps/web/public/review/after/image-studio-1440.webp) | 9 → 0 | Identify the processed canvas. Increase the adjustment hit areas and keep the export preview clear. |
| [Contour Studio](../apps/web/public/review/after/kyc-1440.webp) | 30 → 0 | Label the contour scene with an image role and enlarge the ten adjustment tracks. |
| [BotLab](../apps/web/public/review/after/botlab-1440.webp) | 3 → 0 | Increase timeline height and identify palette, saved robot and canvas controls. |
| **Total** | **259 → 0** | 135 measured study views |

## Reproduction

| Surface | Desktop view | Phone view |
| --- | --- | --- |
| Components | [1360 px](review/foundations/components-1360.jpg) | [390 px](review/foundations/components-390.jpg) |
| Motion | [1360 px](review/foundations/motion-1360.jpg) | [390 px](review/foundations/motion-390.jpg) |
| Design review | [1360 px](review/foundations/review-1360.jpg) | [390 px](review/foundations/review-390.jpg) |

```sh
pnpm format:check
pnpm check
pnpm browser:check
```

Run against the local app for a focused check. The default server root is `http://127.0.0.1:5182/ui-designs/`. Override it with `BASE_URL` if needed.

```sh
pnpm verify:components
pnpm verify:workbench
pnpm verify:playback
FULL_MATRIX=1 AUDIT_A11Y=1 pnpm verify:demos
ONLY_DEMOS=originkit,wet-paint-flow pnpm review:capture
```

`review:capture` replaces the selected **after** WebPs. Omit ONLY_DEMOS to run all studies. WIDTHS can select 1440, 768, 390 or a comma-separated subset. Set METRICS_FILE to save the geometry report. The Wet Paint capture selects Wheat Field with Cypresses through the study's built-in scene picker, keeping both sides comparable. Keep the baseline in `apps/web/public/review/before` fixed for this comparison. Refresh the visible gallery previews separately after substantial visual changes.

## Integrating later

1. Preserve the client checkout and its local changes. Commit or transfer the isolated edits only when ready, including new files and the before/after captures. A diff of tracked files alone omits the new tools.
2. Bring the PR #1 merge into a separate integration branch based on the client work before applying this follow-up. Resolve shared guidance and reference-ledger additions together. Retain the client's routes and assets.
3. Recheck the demo catalogue, the 45-study capture inventory and gallery counts if the client adds a study. The two new tools are utility routes, outside the catalogue.
4. Rebuild and run the browser suite against that integration branch. Check existing client storage keys, notes and saved items with a disposable browser profile. No deployment or branch switch is part of this review.

## Verification notes

The merge baseline passed 42 unit tests. The follow-up passed 60, including recovery, spring reversal, review validation, import traversal and control composition. The inventory covered 132 application TSX files and 387 native control, link and canvas declarations. The component browser supplied 249 source files, each opened locally. The gallery's first load skipped review images, the source catalogue and the large graphics bundles in a clean browser.

The three-width route pass and a separate axe pass each covered 138 views including the gallery. A further 92 desktop and phone checks ran with motion enabled. The three new or revised tools also received focused layout checks from 320 through 1360 px. The motion checks cover all 23 source dialogs, the live clipboard and download, a physical step response, pixel opacity changes, falling particles and the reel yielding to keyboard focus. The seven review choices and local notes belong to the person using this browser. The initial review count stays at zero by design.

These runs used Chromium with software WebGL. They do not establish mobile GPU performance, screen-reader compatibility or cross-browser coverage. Three.js and the physics scene still exceed Vite's default chunk-size advisory. Preserve route-level loading when adapting them. See the [source and test record](../REFERENCES.md) for revisions and capture fingerprints.
