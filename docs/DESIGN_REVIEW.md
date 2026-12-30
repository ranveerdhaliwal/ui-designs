# Browser Designs review · 27 December 2026

The collection's strongest feature is the range of things a visitor can do. A weaving draft, a procedural island and a workflow editor each deserve a different visual language. The common issues were finding a study, getting back to it and using small controls on a phone.

[Before](review/gallery-before.jpg) · [Desktop](review/gallery.jpg) · [Phone](review/gallery-phone.jpg) · [Try the Ink Route prototype](ink-route.html)

![The new design index at 1360 pixels wide](review/gallery.jpg)

## What changed

The index now shows each design once. Search, categories, activity filters, layout and results stay in place as a group. The search field used to move up when the featured row disappeared. The new first row pairs a paper landscape with an audio tool and a typographic site. It uses the same order as previous/next navigation. Existing route addresses are unchanged.

The grid prioritizes artwork. The list fits more names on screen. Both support bookmarks. Only study IDs go into local storage. Search terms and layout stay in memory across routes. The random action draws from the filtered results, including saved designs. With storage blocked in Chromium and Firefox, the gallery warned that saves were temporary. Bookmarks survived navigation and cleared on reload.

### Study-by-study decisions

| Studies | Finding and decision |
| --- | --- |
| Field Studies | The original phone sidebar placed the sliders to the right of five horizontally scrolling buttons. All five choices now wrap above the controls. A centered, responsive canvas and a shaded caption keep the graphic and text visible together. |
| Motion Studies | Consolidated repeated tab, gallery and single-study markup. Removed conflicting dark styles from the light controls, made artwork selection explicit and wired a distinct painted Floren background. The code examples now default to local previews. |
| Dreamscapes, Veloscope, Elsewhere | Strengthened separation between type and artwork. Wrapped the identity chooser on phones. Elsewhere keeps its first call to action above the floating navigation and tracks chapters in short landscape viewports. |
| Eragon, Connected Work, Conversion | Eragon now exposes all three documents in a space on phones and reuses its filtered list for the empty state. Strengthened the workflow labels, call to action and footer copy in the other two studies. |
| Neue Montreal, Aeterna, Alethia Earth, Commerce Editions | Kept the composition of each site. Improved subdued labels where needed and replaced oversized display assets with smaller WebPs. Alethia's smaller phone wordmark needed a darker green. |
| Time, Well Spent and A Little Reset | Strengthened steps, navigation and supporting text while retaining the illustrations and quiet backgrounds. Wellness uses smaller images on the home and reading screens. |
| Flying Papers, Content Architecture, Editorial Decks | Deepened the violet and red fields behind pale type, improved the structure caption and gave the small brand-guide label its own high-contrast ink. |
| Motion Library, Type Laboratory, Pixel Dreams | Fixed the repeat distance of the image strip and keyboard placement of ripples. Scrambled text exposes a stable accessible string. Pixel Dreams loads separate preview images and fetches the PNG for the viewer and download. |
| Paper Worlds, Precision, Chromatic, Metamorphosis, Orrery | Retained the distinct chapter compositions and reversible scroll behavior. Darkened Orrery's supporting labels. Keep the static chapter views available as the collection grows. |
| Luma Objects, Archipelago, Resonance | Kept the 3D scenes isolated by route. Their large shared graphics payload is the main remaining bundle cost. Check texture memory and thermals on hardware before increasing fidelity. |
| Soundprint, Transit Desk, Loom Room | The output and controls already share a clear hierarchy. Preserve that model for any future studio. Test their longer sessions, especially saved observing plans and repeated exports, on physical touch devices. |
| Relay Operations, Print Studio, BotLab | Kept the existing editor and keyboard flows. The next usability study should measure whether first-time visitors can find undo, import and export without guidance. |
| Contour Studio, Quasar, Wet Paint | Kept their existing rendering and recovery paths. The isolated Wet Paint engine remains a legacy exception. A separate lifecycle and typing pass would be safer than mixing engine changes with this gallery review. |

## Measured impact

The baseline is the working tree at the start of this review, including the existing uncommitted studies. The numbers below are sums of encoded image resource bodies on cold Chromium visits at 1360 × 900 or 390 × 844, device scale factor 1, reduced motion, before scrolling. Each route used a fresh browser context. Lazy loading, density and viewport size affect the result.

| Entry | Before, bytes | After, bytes | Reduction |
| --- | ---: | ---: | ---: |
| Index, desktop | 950,434 | 426,326 | 55% |
| Index, phone | 448,436 | 148,616 | 67% |
| Pixel Dreams | 4,392,147 | 1,042,770 | 76% |
| Elsewhere | 2,908,256 | 1,106,242 | 62% |
| Motion Library | 2,701,766 | 925,170 | 66% |
| Neue Montreal | 2,190,795 | 922,170 | 58% |
| Commerce Editions | 1,956,676 | 499,572 | 74% |
| Motion Studies | 1,235,876 | 402,566 | 67% |
| A Little Reset | 550,123 | 38,094 | 93% |

The main JavaScript chunk grew from 38.92 to 39.95 kB gzip. Original image files remain available, so the additional WebPs increase the static files on disk. The Three.js chunk is still 734.29 kB before compression and loads only on graphics routes. No new package was required.

At maximum density, Prism Grid formerly built 400 separate cells and updated React state for every pointer move. It now paints repeating CSS gradients and directly positions one lens. The complete field workspace had four descendant divs during the check. For Reactive Lines, an instrumented Canvas 2D stroke counter recorded zero additional strokes in the second after settling in Chromium and Firefox. The moving fields now advance using elapsed time.

### Verification

- Reviewed desktop and phone captures of all 37 studies and the index. On the initial desktop scan, axe flagged 191 elements across 17 pages, including one invalid ARIA attribute. The repeated scan reported zero under the same WCAG 2.0 A/AA and 2.1 AA tags.
- The 1440, 768 and 390 px Chromium audit found seven more low-contrast elements on two phone layouts. Reran both affected routes and the index at all three widths after correcting them. No findings remained in the checked default views.
- Firefox with motion enabled passed 114 route and layout checks. Separate Chromium and Firefox checks exercised gallery layouts and chapter navigation at 320 × 700, 844 × 320, 768 × 1024 and 1360 × 900.
- Automated checks do not cover every panel or certify accessibility. Check contrast over moving artwork by eye, and test real touch scrolling, screen readers and sustained WebGL performance on devices.

## What to build next

The [Awwwards experimental collection](https://www.awwwards.com/websites/experimental/) suggested two useful gallery patterns. [DISC](https://www.awwwards.com/sites/disctm-3d-cd-archive) describes alternate ways to browse a single archive. [Recto / Verso](https://www.awwwards.com/sites/recto-verso) describes an ending specific to one visitor. Here visitors can change layout and deliberately choose what to remember.

### 1. Ink Route · interactive prototype

[Open the standalone HTML file](ink-route.html) in a browser. Drag the curve or adjust Bend with the keyboard. The five sampled inks immediately recolor an original botanical poster. Save CSS produces five custom properties. The contrast figure compares the poster's text and paper only.

[![Ink Route with a five-ink poster proof](review/ink-route.jpg)](ink-route.html)

[Color Coordinates](https://www.awwwards.com/sites/color-coordinates) suggested using a curve for palette selection. Ink Route uses a two-dimensional HSL field and a quadratic lightness curve. Quasar edits a luminous scene and Loom Room chooses existing yarns. This study creates reusable colors. Before integrating it as a new route, try a second proof such as a small interface, add undo and verify exported colors on both examples.

### 2. Low Water · a tidal field guide

Pull down a band of water to uncover a cross-section of a rock pool. At each tide height a different set of organisms is visible. Select a specimen to pin a line drawing to a field notebook. A range input and three tide presets give the same access without dragging. Test whether a first-time visitor can find three specimens and tell which is submerged. Start with a fictional pool and original SVG shapes.

[Loiter Airways](https://www.awwwards.com/sites/loiter-airways) suggested a physical reveal. This would give Archipelago's tide idea a different purpose, with discovery tied to a cross-section.

### 3. Parcel Drift · a wind puzzle

Lay three wind arrows on an illustrated harbor, release a paper parcel and watch its path. After a miss, keep the previous trajectory visible and let the visitor change one arrow. Offer single-step playback and a static path for reduced motion. Try one harbor, one pier and a deterministic seed before adding levels.

[The Aviator](https://www.awwwards.com/sites/the-aviator) and [Decorate the Nettle](https://www.awwwards.com/sites/decorate-the-nettle-ortica-christmas-2026) prompted the flight and limited-action themes. The new interaction would be planning and correcting a route.

### 4. Contact Sheet · a photographic comparison desk

Choose one local photograph, bracket exposure and grain across six proofs, mark two and slide a loupe between them. Export a labeled contact sheet. Print Studio already covers single-image treatments. This idea centers comparison, repeatable recipes and a decision between alternatives. Start with a single bounded worker job and cancel it when the source changes. Label the treatments as simulations.

[Latent](https://www.awwwards.com/sites/latent-a-film-physics-engine) prompted the film theme. Its calibration claims were not evaluated.

### 5. Ticket Drawer · a personal collection print

Turn saved studies into a folded concert program. Pick three bookmarks, reorder them with move buttons and print a two-sided sheet with matching study numbers and local route labels. Use the existing thumbnails and browser print styles. Verify that names, order and numbering survive a print-to-PDF round trip without tracking the visitor. This is the smallest follow-up to the archive and exhibition references.

Source status, test identities and adoption decisions are in [REFERENCES.md](../REFERENCES.md).
