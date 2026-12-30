# Project References & Inspiration

This document serves as a permanent archive of the brilliant links, inspiration sources, and libraries we discussed while building this highly polished UI collection.

### Websites & Libraries
- [OriginKit](https://www.originkit.dev/): A fantastic showcase of 23 complex animations (mesh, infinite gallery, kinetic grid, etc). Major inspiration for the Quasar showcase.
- [Backgrounds Supply](https://backgrounds.supply/freebies): Beautiful background inspiration and freebies for the Big Bold Hero concepts.
- [Scroll-World (oso95)](https://github.com/oso95/scroll-world): The incredible vanilla JS scrub engine that we ported into our React `ScrollEngine` to power seamless Veo video scrubbing.
- [MotionSites AI](https://motionsites.ai/): Curated collection of high-aesthetic 3D & motion landing pages, creative footers, editorial waitlists, and interactive prompt designs.

### Images
All historical reference images (including Shopify screenshots, Big Bold Hero inspiration, Ostra/Lumen/Vanta concepts, and the massive gradient/marketing moodboards) have been permanently archived in `apps/web/public/references/` within this project.
- `motionsites_references.png`: 4 distinct archetypes (Vitra sunny editorial waitlist, Floren painterly landscape & footer, Castle 1-bit dithered stone waitlist, and Monochrome film grain auth card).


## Living verification ledger — 2026-10-18

The links and attachments above predate this implementation pass. Their original receipt dates were not recorded; **2026-10-18 is the ledger review date, not a reconstructed receipt date**. No external source was downloaded or independently reverified during this pass. Local testing validates this repository's implementation, not claims made by the original sites.

| Exact source / attachment identity | Received | Intended use | Verification state | Local test / result | Decision / next action |
| --- | --- | --- | --- | --- | --- |
| https://www.originkit.dev/ | Previously received; date unknown | Inspiration for 23 reusable motion studies | reviewed (existing local implementation); external source unverified | All 23 cards retained; desktop/mobile route smoke passed | adopted as inspiration; preserve attribution, validate copied components individually |
| https://backgrounds.supply/freebies | Previously received; date unknown | Visual inspiration for hero identities | reviewed (existing artwork only); external terms unverified | Seven identities use repository-local assets | adopted locally; verify asset provenance before commercial reuse |
| https://github.com/oso95/scroll-world | Previously received; date unknown | Portable scroll-scrubbing engine | reviewed (local adapter); upstream version unrecorded | Typed adapter retained; active Elsewhere route uses local images and passed route smoke | deferred for video integration until suitable footage is supplied |
| https://motionsites.ai/ | Previously received; date unknown | Vitra, Floren, Castle, and Cinema illustration/form concepts | reviewed (local components); external source unverified | Base-aware local assets; callback rejection and local preview regression tests pass | adopted as inspiration; connect real services only through typed callbacks |
| apps/web/public/references/motionsites_references.png | Previously attached; date unknown | Four illustrated archetypes | reviewed as existing repository source material | Existing artwork preserved; no re-generation or source-quality claims | retained |
| apps/web/public/references/ref_vitra.png; ref_floren.png; ref_castle.png; ref_welcome.png | Previously attached; date unknown | Cropped visual reference material | received; not independently authenticated | Not used as evidence of functional behavior | retained for visual comparison |

Implementation baseline: `6e125db9399bc3648860e08fd0d53f295548366e` plus the user's existing uncommitted changes. Validation refers to the working-tree upgrade on 2026-10-18, not that baseline commit. Node 22.22.2, pnpm 9.15.0, TypeScript 5.7.3, and the installed Chromium 1228 build were used locally; exact dependency resolutions are in `pnpm-lock.yaml`.

Retained local scroll engine SHA-256: `d8f05cb4c2dcb0113797b545976b2b0905ee2caf79716819e98ce613d0017362`.

## Local implementation review — 2026-10-29

No new external research sources were introduced in this pass. The exact source URLs, attachment identities, and unknown original receipt dates above remain unchanged. External claims, licensing, and upstream versions remain unverified; the following results concern only this repository.

- **OriginKit inspiration — adopted / tested locally:** all 23 experiment cards retain pause/replay behavior and now expose their repository source on demand. Shared animation scheduling suspends supported canvas loops offscreen and in hidden tabs.
- **Background and MotionSites inspiration — adopted / tested locally:** seven identity studies retain local artwork; the four illustrated forms share cancellation-safe request state and honest local-preview responses. No backend submission was enabled.
- **Scroll-World — deferred for video integration:** the active landscape journey gained chapter navigation. The retained scrub adapter is unchanged; this is not new evidence about upstream video performance.
- **Existing artwork and attachments — retained:** Alethia and the collection viewers use existing local images. Atlas measurements are explicitly authored sample data, not observations inferred from the artwork.

Local validation includes strict TypeScript with exact optional properties, hook-aware ESLint, 27 unit regressions, Chromium and Firefox workflow checks, and automated WCAG checks of BotLab, Alethia, Print Studio, and Relay. The four audited routes had no automated violations after repairs. This does not certify the source websites or establish commercial rights to their artwork.

Tested working tree based on commit `6e125db9399bc3648860e08fd0d53f295548366e`. Dependency resolutions are pinned in `pnpm-lock.yaml`, SHA-256 `e278c8c95f4be2e52c0f50f254b8405b3828f33fdedae7f1169eb3fcdfd99cac`. Local browser builds: Chromium 1228 and Firefox 1532. Retained Wet Paint renderer SHA-256: `a96bd2d31778e9c39aff39fe8c4df470901833dac67ec6f2ecb99b2dc5c65e04`; its new recipe boundary is typed and validated, while the renderer remains a documented legacy typing exception.

## GitHub 3D experiments — 2026-11-08

Requested scope: search open-source GitHub projects and try new desktop/mobile 3D website ideas. Research is read-only: repository descriptions and licenses were reviewed, but upstream applications were not installed or executed. These are original local scenes using the already installed Three.js 0.185.1, not claims of upstream performance. No upstream artwork/models are imported.

| Exact source | Received/reviewed | Exact reviewed ref / commit | License verification | Intended use and state | Local test / next action |
| --- | --- | --- | --- | --- | --- |
| https://github.com/mrdoob/three.js | 2026-11-08 | `r185` / `2431a09f46f34c560bc8e44b33be0e567723d5b9` | MIT; [license](https://github.com/mrdoob/three.js/blob/dev/LICENSE); SHA-256 `8b378ebe60e2fe500158cb0ac71cb5e8b7d92953c2abcc63a0eb90499653b5bc` | adopted / tested locally — existing renderer, instancing, procedural studio lighting | Upstream not run; local validation and decisions below |
| https://github.com/pmndrs/examples | 2026-11-08 | `main` / `541599ac5ad913de85796403c1c6927ada3b303c` | MIT; [license](https://github.com/pmndrs/examples/blob/main/LICENSE); SHA-256 `3d0d021cc815b4a4af16e5a71f0ed37a6d82d5e8af60f1d5a214e01f20cdbc73` | adopted as inspiration — original local 3D product page; no upstream code copied | Upstream not run; local validation and decisions below |
| https://github.com/pmndrs/react-three-examples | 2026-11-08 | `main` / `b3fb71769fa8be17da6bb8879ca700a59cac852f` | MIT; [license](https://github.com/pmndrs/react-three-examples/blob/main/LICENSE); SHA-256 `83738a3c94fd04668f49359b44eec04c18bafef0dcc955f3345c28c5d65064bf` | deferred — reviewed README uses alpha Fiber 10 / Drei 11 and WebGPU; keep existing mobile-compatible stack | Upstream not run; local validation and decisions below |
| https://github.com/pmndrs/drei | 2026-11-08 | `master` / `bf6f4addf47467d3885de272d94ca5127f6ef68f` | MIT; [license](https://github.com/pmndrs/drei/blob/master/LICENSE); SHA-256 `2e36b208b403882158daf95cae207087bbb830db4d434a79ebafffca177244c8` | reviewed — compare existing helpers; no additional helper dependency needed | Upstream not run; local validation and decisions below |
| https://github.com/arashmh/proceduralterrains | 2026-11-08 | `main` / `493a4cd6cb7a7c4fe6af9822fc9fefbd23e9f2ea` | MIT; [license](https://github.com/arashmh/proceduralterrains/blob/main/LICENSE); SHA-256 `2be9fd3f4f785f39a03a3a69a45336e963de0b0ce7684a93750e24ecd5473bbb` | adopted as inspiration — independent bounded island geometry; no upstream code copied | Upstream not run; local validation and decisions below |
| https://github.com/barrulus/proceduralterrains | 2026-11-08 | `main` / `493a4cd6cb7a7c4fe6af9822fc9fefbd23e9f2ea` | MIT; [license](https://github.com/barrulus/proceduralterrains/blob/main/LICENSE); SHA-256 `2be9fd3f4f785f39a03a3a69a45336e963de0b0ce7684a93750e24ecd5473bbb` | adopted as inspiration — independent bounded island geometry; no upstream code copied | Upstream not run; local validation and decisions below |

Exact technique references reviewed: https://github.com/mrdoob/three.js/blob/r185/examples/webgl_instancing_dynamic.html and https://github.com/mrdoob/three.js/blob/r185/examples/jsm/environments/RoomEnvironment.js (r185 commit above; MIT, imported from the existing installed package rather than copying the example). Poimandres README: https://github.com/pmndrs/react-three-examples; license reference: https://github.com/pmndrs/drei/blob/master/LICENSE. The arashmh terrain result redirects to / shares the same commit as barrulus/proceduralterrains; both exact discovery identities are retained.

Design decisions: Luma Objects explores a 3D product configurator; Archipelago explores a procedural diorama; Resonance explores instanced kinetic sculpture. WebGPU-only effects, volumetric raymarching, downloaded HDRs, and physics dependencies are deferred for this round. Mobile support is a local testing target, not inferred from an upstream README.

### Local results and adoption update — 2026-11-08

- **Adopted:** Luma Objects, Archipelago, and Resonance are original local implementations. Three.js `InstancedMesh` and the installed `RoomEnvironment` are tested in these routes. Poimandres product-page and terrain-project ideas inform the direction; their applications, assets, and shaders were not downloaded or executed.
- **Still deferred:** Fiber 10/Drei 11 alpha migration, WebGPU-only examples, volumetric clouds, external HDRs/models, and new physics dependencies. The existing Drei dependency was reviewed but no new helper was adopted by these scenes.
- **Tested:** TypeScript, ESLint, 37 unit regressions, and production compilation pass. Firefox passed all three scenes at 1440 and 390 pixels in normal/reduced-motion modes, including rendered pixels, control effects, PNG/specification downloads, pause, offscreen suspension, context-loss recovery, unavailable-WebGL fallback, and three axe audits with no reported violations. Chromium phone testing also passed actual emulated horizontal rotation and vertical page scrolling. Desktop/tablet/phone route and gallery smoke checks passed.
- **Production browser verification — passed:** Chromium completed all 18 scene/viewport/motion combinations (1440, 768, and 390 pixels), actual emulated touch gestures, context recovery and unavailable-WebGL cases, three axe audits with zero reported violations, and 12 new-route/homepage checks. The offscreen assertion waits for the browser’s visibility notification before measuring suspended frames, avoiding a fixed-delay race under software rendering.
- **Measured local renderer workload:** Luma 43 draw calls / 21,776 triangles; Archipelago 34 / 22,936; Resonance 5 / 50,012. These are scene workload observations from the local browser, not FPS claims or physical-device benchmarks. Pixel ratio is capped at 1.25 for small canvases and 1.75 otherwise. Physical iOS/Android hardware has not been tested. WebGL 2 is required for live scenes; fallback/retry behavior is tested.

Tested baseline: `13e8fc43d72dd4748fedb888246b7f17db5e32bc` plus this working tree. Three.js 0.185.1; Node 22.22.2; pnpm 9.15.0; Chromium 1228; Firefox 1532. No new runtime dependency was installed.

- `pnpm-lock.yaml` SHA-256: `e278c8c95f4be2e52c0f50f254b8405b3828f33fdedae7f1169eb3fcdfd99cac`
- `apps/web/src/features/spatial/lumaScene.ts` SHA-256: `b95190dd408a7b1901fbbb609abb6fac2b7b003fff0d438d0acdaf9c148ad907`
- `apps/web/src/features/spatial/islandScene.ts` SHA-256: `14da4d0f853dc8be3917d890f46e8fa08f42c36e2e725d84044106893df78fa6`
- `apps/web/src/features/spatial/resonanceScene.ts` SHA-256: `902e31f32378cf3a40990d327b93acd88c1e2ad2191b34dbd2f5f343195a3303`
- `apps/web/src/features/spatial/SpatialCanvas.tsx` SHA-256: `43f01eb0d8b2c67f708ed216bd0ffff0caebf88c1f051cb9dc4a099d14b2756c`

## Textile workshop and future combinations · 2026-11-17

Research discovered during the repository review. Local implementation uses Canvas 2D. Upstream applications were reviewed through their published descriptions and were not executed.

| Source | Date reviewed | Intended use and evidence | Local test and decision |
| --- | --- | --- | --- |
| https://github.com/TrumanFung/Weave-Generator | 2026-11-17 | Reviewed the description of a draft editor that derives cloth from threading, tie-up and treadling. | Adopted the drafting idea. Local Loom Room uses straight or point orders, a four-shaft tie-up and independent rendering. Keyboard edits change pixels and reversing an edit restores them. |
| https://github.com/JolienOosterveer/Weaving-Pattern-Editor | 2026-11-17 | Reviewed its weaving editor and image export workflow. | Adopted swatch export as an interaction. Local PNG download passed the browser regression. |
| https://observablehq.com/@quadbits/warp-and-weft | 2026-11-17 | Reviewed as a candidate visual reference for generative cloth. | Deferred. No notebook runtime or upstream rendering was tested. |
| https://observablehq.com/d/9be031d810f6ec61 | 2026-11-17 | Reviewed as a second candidate reference for woven fabric studies. | Deferred. No notebook code tested. |
| https://science.nasa.gov/eyes/ and https://science.nasa.gov/learn/heat/resource/nasa-jpl-eyes-on-asteroids-web-app/ | 2026-11-17 | Reviewed the published interactive orbital explorer for a combination of Orrery and Relay Operations. | Candidate. Prototype a fictional observation scheduler with scrubbable time and visible observation windows. No local test yet. |
| https://github.com/googlecreativelab/chrome-music-lab | 2026-11-17 | Reviewed the Web Audio experiments and spectrogram listing. | Candidate. Combine Resonance and Print Studio to turn a short synthesized phrase into a printable spectrum. No local test yet. |

Local checkout at testing was `13e8fc43d72dd4748fedb888246b7f17db5e32bc` plus working-tree changes. Tested with Chromium build 1228, Three.js 0.185.1 and Node 22.22.2. SHA-256 identities for this round follow.

- Loom rendering, `fabric.ts` — `d8b07de9d65648c86c0295927f0f57fdab4f475a7eb60d8b5396208eee07a9b8`
- Loom controls, `LoomRoom.tsx` — `0e41fb375d5c8010ac8c9350086e8a3ff53b1de9944f4fce16257841f94a8fae`
- Loom styles, `LoomRoom.module.css` — `9785df2197f1cf15cfd83c951d691f76562daf167a22c40240253deb993de353`
- Instanced Luma scene, `lumaScene.ts` — `f0b49a551284cc46f2848c832f9443a08ac11a71ae19d9bcbe6862cd9b1b8792`. Chromium measured 12 draw calls and 21,776 triangles. Previous baseline measured 43 and 21,776.

The final lockfile SHA-256 is `728f06ac4ebef93e18e8bab432ccf969058b708441e23259328de801658eba40`. Removing the unused query provider reduced the production main JavaScript chunk from 145,362 to 116,781 bytes, or 47.10 to 38.62 kB gzip. A cold Chromium phone-width visit loaded the main and client chunks. Three converted hero/footer images across Veloscope, Aeterna, Neue and Editorial Decks went from 3,728,776 to 1,321,556 bytes in total at their original dimensions. FFmpeg full-image SSIM for each conversion was between 0.979 and 0.988. The PNG source files remain available at their existing public paths.

## Soundprint, Transit Desk and local fonts · 2026-11-18

| Source | Date received or reviewed | Evidence and intended use | Local test and decision |
| --- | --- | --- | --- |
| https://github.com/googlecreativelab/chrome-music-lab | 2026-11-17, adopted 2026-11-18 | The published Web Audio experiments inspired a playable print studio. | Adopted the idea. Original local additive synthesis and harmonic plotting use the same five partials. Desktop and touch checks exercised composition, playback, freezing a passage and a byte-matched 1000 × 700 PNG export. Upstream code was not run. |
| https://science.nasa.gov/eyes/ and https://science.nasa.gov/learn/heat/resource/nasa-jpl-eyes-on-asteroids-web-app/ | 2026-11-17, adopted 2026-11-18 | Interactive time exploration inspired the fictional observing shift in Transit Desk. | Adopted time scrubbing and target tracking. Local checks cover the visible sky, conflicts, next available slots, end of shift and persisted bookings. All positions and times are generated locally. Upstream applications were not tested. |
| https://registry.npmjs.org/@fontsource-variable/inter/-/inter-5.3.0.tgz | 2026-11-18 | Reviewed package metadata and included SIL OFL 1.1. Verified the package SHA-512 against its registry integrity before extracting the Latin variable font. | Adopted 5.3.0. Local WOFF2 SHA-256 `3100e775e8616cd2611beecfa23a4263d7037586789b43f035236a2e6fbd4c62`. Used by interfaces that specify Inter. |
| https://registry.npmjs.org/@fontsource-variable/manrope/-/manrope-5.3.0.tgz | 2026-11-18 | Reviewed metadata and included SIL OFL 1.1. Verified registry integrity before extraction. | Adopted 5.3.0. Local WOFF2 SHA-256 `a30ddcd349703aff7464c34bef3fffdff405ee50c113440d7c8693c02d210972`. Verified on the Shopify route. |
| https://registry.npmjs.org/@fontsource-variable/jetbrains-mono/-/jetbrains-mono-5.3.0.tgz | 2026-11-18 | Reviewed metadata and included SIL OFL 1.1. Verified registry integrity before extraction. | Adopted 5.3.0. Local WOFF2 SHA-256 `18be452724bfdc236c074ca94a249a7f41a86752c7d04ab258ce9ed5651f6a7e`. Verified on Content Architecture. |

Tested on checkout `13e8fc43d72dd4748fedb888246b7f17db5e32bc` plus working-tree edits. Soundprint score SHA-256 `b2fd6a5a04c0d564a0f4386318afeeb0252f0ef87136db3b33b4521566cd7e17`. Transit Desk scheduling model SHA-256 `129755ce09369c0bce44a710e0e8bb72814cedf6f6fab70e73851376d8306fc9`. Chromium build 1228 fetched zero font files on a cold gallery visit. Font licenses ship in `public/licenses/fonts/`. Non-Latin glyphs use the configured fallback fonts.

## Awwwards gallery review · 2026-12-27 UTC

The user requested Awwwards research on 2026-12-27 UTC. The date applies to each discovery below. The browser review covered the Awwwards listings, including their descriptions and credits. The creators' descriptions are unverified claims about their projects. No upstream application, asset or source distribution was imported or tested. Local results refer only to Browser Designs. See [the review and concept shortlist](docs/DESIGN_REVIEW.md).

| Exact source | Received / reviewed (UTC) | Evidence and intended use | Local test status | Decision or next step |
| --- | --- | --- | --- | --- |
| https://www.awwwards.com/websites/experimental/ | 2026-12-27 | Reviewed the experimental index for interactions missing from our 37 studies. | Reviewed against the catalogue and desktop and phone screenshots. | Adopted as a discovery source. |
| https://www.awwwards.com/sites/disctm-3d-cd-archive | 2026-12-27 | Reviewed Yi Xiang's description of alternative views of one archive. | Tested grid/list switching and return navigation with Chromium keyboard and emulated touch. | Adopted the view switch. A physical archive remains a candidate. |
| https://www.awwwards.com/sites/recto-verso | 2026-12-27 | Reviewed Bohdan Ratiiev's visitor-specific end of an exhibition. | Tested saving, reload, removal and empty states in Chromium. | Adopted explicit saves. A printable visit record remains a candidate. |
| https://www.awwwards.com/sites/color-coordinates | 2026-12-27 | Reviewed Tom Bar-Gal Arbiv's use of an editable curve for palette creation. | Tested the local Ink Route prototype in Chromium and Firefox. CSS download matched all five swatches. | Adopted the curve idea in a standalone prototype. Gallery integration deferred. |
| https://www.awwwards.com/sites/loiter-airways | 2026-12-27 | Reviewed Divyansh Verma's window shade as a scene change. | No local prototype. | Candidate for a tactile reveal. |
| https://www.awwwards.com/sites/latent-a-film-physics-engine | 2026-12-27 | Reviewed alilin406's film effects description. Calibration claims unverified. | No local prototype. | Candidate for an exposure comparison study. |
| https://www.awwwards.com/sites/the-aviator | 2026-12-27 | Reviewed the EPIC Agency listing and gameplay highlight title. | No local prototype. | Deferred continuous flight. Consider a short navigation challenge. |
| https://www.awwwards.com/sites/decorate-the-nettle-ortica-christmas-2026 | 2026-12-27 | Reviewed Ortica's limited throws in a diorama. | No local prototype. | Candidate for a bounded physics interaction. |
| https://assets.awwwards.com/awards/gallery/2020/10/resn-vanmoof.pdf#page=9 | 2026-12-27 | Reviewed the interactive product keynote excerpt for a guided demonstration. | No local prototype. | Deferred because Precision and Luma already cover product exploration. |
| https://assets.awwwards.com/awards/gallery/2020/10/live-presentation-chiara-denis-petr.pdf#page=11 | 2026-12-27 | Reviewed the place-based storytelling excerpt. | Compared with Elsewhere and Paper Worlds. | Deferred another linear landscape journey. |
| https://www.awwwards.com/mobile-excellence-guidelines.pdf#page=1 | 2026-12-27 | Reviewed mobile checklist excerpt for search, tap targets and image loading. | Tested 480 and 960 px preview generation and cold gallery transfers. | Adopted as review prompts. |

### Local verification identities

Checked out `13e8fc43d72dd4748fedb888246b7f17db5e32bc` with existing working-tree changes. Node 22.22.2, pnpm 9.15.0, Vite 6.4.3, Playwright 1.61.1, Chromium 149.0.7827.55, Firefox 151.0, @axe-core/playwright 4.10.2 and FFmpeg 6.1.1-3ubuntu5. The Awwwards pages had no supplied version or code revision. The local measurements apply to these files only.

| Local material | SHA-256 |
| --- | --- |
| Standalone Ink Route HTML | `37f0b48dcc176495d799b6b55711d7dd1a87a0c8a484ae979c8ae19a0203ea94` |
| pnpm-lock.yaml | `728f06ac4ebef93e18e8bab432ccf969058b708441e23259328de801658eba40` |
| Application source and scripts manifest | `557b8468e81757414d407e53aa8c181b98ae61e85a5f5df44a2ea16fb2f6e59b` |
| Public WebP manifest | `308dc035794a2f2d7fbe84ba09b475d7e7f06d0f2b12d0c7116d7ba85ef96b97` |

Reproduce the two manifest digests from the repository root on Linux.

```sh
find apps/web/src scripts -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum | sha256sum
find apps/web/public -name '*.webp' -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum | sha256sum
```

The display WebPs derive from 20 existing local PNG and JPEG files. FFmpeg libwebp used compression level 6 and quality 90, raised to 97 for lumen, vanta, ostra, sidekick, retail and the Floren landscape. For the 16 full-dimension encodes, FFmpeg SSIM on gbrp frames ranged from 0.950035 to 0.995580. The four dither previews used Lanczos scaling to 800 px width and quality 94. The original PNGs remain the detail and download sources. The 20 display files total 5,318,876 bytes compared with 17,789,082 bytes of source images. The [review](docs/DESIGN_REVIEW.md) separates those file sizes from cold browser transfers.

## Eight Three.js studies · 2026-12-27 UTC

The follow-up approved eight original concepts in the conversation on 2026-12-27. No additional external research links, models, recordings or image packs were supplied. The Awwwards entries above retain their original review scope. The table records the local inputs and changes in evidence.

| Source or local identity | Received or reviewed | Intended use | Verification and local result | Decision |
| --- | --- | --- | --- | --- |
| Conversation request for The Apartment, Shadowplay, Abyss, Chroma Glass, Fold, Gravity Department, Strata and After Hours | Received 2026-12-27 | Extend the existing spatial studies | Tested all eight browser routes, control effects, accessibility and navigation. See [field guide](docs/THREE_STUDIES.md). | Adopted as gallery studies. |
| `three@0.185.1` and bundled RoomEnvironment, RoundedBoxGeometry and BufferGeometryUtils | Reviewed 2026-12-27, existing local dependency | WebGL rendering, environment lighting and furniture batching | Tested in Chromium with software WebGL. The Apartment overview fell from 273 to 53 renderer calls during development. | Adopted for the shared viewport. Physical GPU measurements deferred. |
| `@dimforge/rapier3d-compat@0.12.0`, existing lockfile resolution, Apache-2.0 | Reviewed 2026-12-27 | Gravity Department physics | Frozen offline install. Tested impulses, gravity direction, reset and project navigation. License preserved in `apps/web/public/licenses/rapier3d-compat.txt`. | Adopted as a direct dependency and loaded on the Gravity Department route. |
| `apps/web/public/previews/{luma-objects,loom-room,paper-worlds,botlab,originkit,the-apartment,abyss,chroma-glass}.webp` | Reviewed 2026-12-27 | Drawer prints, parcels and billboards | Tested local loading. The first glass parcel was blank until the Chroma Glass preview was generated. The next capture verified the corrected texture. | Adopted. Generate these previews before their dependants. |
| https://www.awwwards.com/sites/disctm-3d-cd-archive | Received 2026-12-27 | Alternate view of a project index | Reviewed listing only. Tested an independently designed city linking the other 44 studies. | Adopted spatial navigation in After Hours. |
| https://www.awwwards.com/sites/decorate-the-nettle-ortica-christmas-2026 | Received 2026-12-27 | Bounded physics interaction | Reviewed listing only. Tested 3D type and parcels using the local physics dependency. | Adopted the interaction idea in Gravity Department. |

Local baseline `13e8fc43d72dd4748fedb888246b7f17db5e32bc` with working-tree changes. The two manifest commands above now produce SHA-256 `cecf6e5fd58b42b7252a2d320680d499b3a52e55ebc06a173030f27be01e2436` for source and scripts and `ac94ce3fb3116a36538e5b2c4e778ab3faa4799c774a4b58a248088561fa1baf` for public WebPs. The tested lockfile SHA-256 is `dcb5f4a41d6aec156a886a29ab63fa1ba950ee0ab81ce3cf3831c0a2d948d6f4`.

- Three.js integrity `sha512-5aojFCXKwnjBRZvUnt3WFfEcvUJgkN5LlijRFN95hMy8WVkG4I0QNcJE+OuWvuJ0bOdStrbfXn0pkd6/QyiAlg==`
- Rapier integrity `sha512-uekIGetywIgopfD97oDL5PfeezkFpNhwlzlaEYNOA0N6ghdsOvh/HYjSMek5Q2O1PYvRSDFcqFVJl4r4ZBwOow==`
