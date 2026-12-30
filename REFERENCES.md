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

## Kingdom Pathway public-site review · 2026-12-30 UTC

| Source | Received | Intended use | Verification and local result | Decision |
| --- | --- | --- | --- | --- |
| https://www.kingdompathway.org | 2026-12-30 | Client-supplied published nonprofit site. Assess the first visit, faith identity and paths to support. | Reviewed and tested. HTTP 200. First fresh desktop load transferred about 3.42 MB including 2.24 MB of images. Mobile transferred about 2.37 MB including 1.19 MB of images. Mobile menu reached Programs and Contact. Footer email was plain text. | Candidate for three separate lightweight previews. Render, publication and Squarespace edits deferred. |
| https://www.kingdompathway.org/home | 2026-12-30 | Footer home link | Tested. HTTP 200. Same visible home content at a second path. | Prefer the root URL in new navigation. |
| https://www.kingdompathway.org/about | 2026-12-30 | Mission, Christian foundation and audience | Reviewed and tested. HTTP 200. Matthew 6:33 is central. Singular and plural spellings coexist. | Retain the faith foundation and standardize the name with the client. |
| https://www.kingdompathway.org/new-page | 2026-12-30 | Program offerings and next step | Reviewed and tested. HTTP 200. Eight services. At 320 CSS pixels, the Life Skills heading overlaps Employment copy. At 390 and 430 the text is cramped. Heading gold #EDCC64 on white measured 1.56:1. | Group services, use natural document flow and add a direct contact action. |
| https://www.kingdompathway.org/donations-1-1 | 2026-12-30 | Giving defaults and FAQ | Reviewed and tested. HTTP 200. Initial $10 monthly plus a checked fee option totaled $10.30 per month. Changing locally to one-time and unchecking coverage displayed $10. FAQ describes pending status. No payment attempted. | Confirm current status and approved wording. Use detached demonstration controls. |
| https://www.kingdompathway.org/contact | 2026-12-30 | Inquiry and referral experience | Reviewed and tested. HTTP 200. Form and labels inspected. Tab reached Skip to Content. No submission. | Offer direct email and clear next steps with minimal information. |
| https://www.kingdompathway.org/privacy-policy | 2026-12-30 | Privacy and contact constraints | Reviewed public text. HTTP 200. No backend verification. | Retain accessible footer link. |
| https://www.kingdompathway.org/terms | 2026-12-30 | Service limits and availability | Reviewed public text. HTTP 200. No verification of program capacity. | Avoid promises of placement. Keep emergency limitations visible near inquiries. |
| https://www.irs.gov/charities-non-profits/charitable-organizations/contributions-to-organization-with-irs-application-pending | 2026-12-30 | Context for donation wording | Reviewed IRS guidance. No local test applicable. The ministry's status was not independently verified. | Defer tax claims to client-confirmed documentation. |
| https://developers.cloudflare.com/pages/configuration/preview-deployments/ | 2026-12-30 | Separate design review site | Reviewed official guidance. No deployment tested. Previews are public by default. | Candidate with Access enabled on the preview and no client material on the production hostname. |
| https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/one-time-pin/ | 2026-12-30 | Email-based client access | Reviewed official guidance via https://developers.cloudflare.com/cloudflare-one/identity/one-time-pin/ . No configuration or email sent. | Candidate for a restricted client preview. |

Checked public pages in isolated Chromium 149.0.7827.55 contexts using Playwright 1.61.1 and Node 22.22.2. Transfer samples sum completed DevTools encoded network bytes after initial load, before scrolling. They describe these runs only. The five primary pages were checked at 1360 and 390 CSS pixels. Axe 4.10.3 reported no violations for the selected WCAG A/AA rules on those five phone views. Manual layout and color checks still found issues. No credentials, editor, new designs, deployment or form submissions were involved.

Local visual comparisons used the working-tree previews in `apps/web/public/previews/small/` for Aeterna, Neue Montreal, Paper Worlds, Motion Studies, Content Architecture and Dreamscapes. All are reviewed references only. No gallery code was changed. Git baseline `13e8fc43d72dd4748fedb888246b7f17db5e32bc`.

Public HTML response SHA-256 samples on 2026-12-30, relative to the supplied origin

```text
cf5fae642ac64ef176a3d8a875e1326b58d56edc97d99db515a7ebdb964f2870  /
18f940ca092182ab0c96e5a3225d5afe6c0149f4ecf04d7bc9e046f3bc89f154  /home
51c512d5a31bf6dff521405b6823f9e62685f0fc8bd57b93561ceb592ac7c38c  /about
50633448734720d837406278e9a385946d2fa1589d1fdbf0a6912743edcc875f  /new-page
d01b9cb11dec7a6bbc106b0d8c621ba2d11394a6b721e432c4026caba9443ccc  /donations-1-1
3255f846cdc85547a1c131a2952fe657a0ecc930fbdb6c12c31551c602ee6afb  /contact
ff60ff91cf99c55664f9d1c5a362c3964d7549350b0ef927778a5dd8effa4144  /privacy-policy
453580b2328a9356bb7727ff26eef59f8116bfd8434637972bac7e17e300db6d  /terms
```

### Kingdom Pathway · three local review sites · 2026-12-30 UTC

All sources in this subsection were received or created on 2026-12-30 UTC. The earlier public-site record remains the source for ministry content. The client selected A, B and C for local review. The draft copy and imagery remain subject to client approval. No changes to Squarespace, DNS, Cloudflare or the Fresno application.

| Source | Intended use | Verification and local test | Decision |
| --- | --- | --- | --- |
| https://www.kingdompathway.org | Ministry branding, content, navigation feasibility | Reviewed again. Public HTML reported templateVersion 7.1, templateId `5c5a519771c10ba3470d8101`. Based on the seven audited URLs above. Tested as local concept pages only. | Adopted for local previews. Client plan, rights, program availability and tax status remain unverified. |
| https://support.squarespace.com/hc/en-us/articles/115000253288-Ajax-loading-in-version-7-0 | Built-in navigation without reloads | Reviewed official docs. Available on select 7.0 templates. No live edits or test. | Rejected as a native 7.1 feature. |
| https://support.squarespace.com/hc/en-us/articles/207135178-Link-to-specific-page-sections-with-anchor-links | Native 7.1 alternative | Reviewed official docs. Local program group anchors tested, editor untested. | Candidate for a one-page implementation. |
| https://support.squarespace.com/hc/en-us/articles/205815908-Customize-parts-of-your-site-with-code-injection | Optional custom navigation | Reviewed official plan requirements. Tested only an independent static-site router. | Deferred pending plan check and tests on a duplicate, especially giving and form behavior. |
| https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40view-transition | Compare navigation strategies | Reviewed. No test of cross-document transitions. Tested same-document transitions and reduced motion in Chromium. | Chose same-document route changes for these previews. |
| https://developers.cloudflare.com/pages/platform/limits/ | Hosting capacity | Reviewed official Pages limits. Free 500 builds/month. Last 100 deployments per project and current production kept, other deployments age out after 30 days. No account quota query or upload. | Candidate with the Access references above, one isolated review project for all concepts. |

#### Visual sources

Each item below was reviewed and adopted for local previews only. The original source response SHA-256 identifies the file before resizing. WebP derivatives are in `apps/kingdom-pathway/assets/`. Chromium rendered the pages with local assets. The favicon uses the mark. Confirm external reuse rights before sharing.

| Asset | Exact source | SHA-256 |
| --- | --- | --- |
| mark | https://images.squarespace-cdn.com/content/v1/6a8a56247364fe0c424e116f/884933c0-f3ca-4af1-92e7-01d10736e453/KPF.png?format=1500w | `05c901feeca3a154dd7a638cf9a05c229f44a02f17e5111120125c015877d4d1` |
| mentor | https://images.squarespace-cdn.com/content/v1/6a8a56247364fe0c424e116f/49530159-d6fa-4f4b-84a3-82b947dcb207/kingdom-pathway-faith-based-mentorship-fresno.png?format=1500w | `78c9c8cd98e757375c8d039f0ceb0906130016234a00aed7d4a27119d4e6bdf4` |
| bible | https://images.squarespace-cdn.com/content/v1/6a8a56247364fe0c424e116f/c75b7fb7-baa8-4db8-a52a-0288081b38ad/Screenshot+%2821%29.png?format=1500w | `1797d3ea6408d1cf9c51e69ee4d5e1254568be8afb3c6f4649e3c9fcebcbd7be` |
| study | https://images.squarespace-cdn.com/content/v1/6a8a56247364fe0c424e116f/bc25ba7d-4946-4f47-8dd6-3cfb0b8a7bc0/kingdom-pathway-woman-black-branded-shirt-church-table-bible.png?format=1500w | `0f83b956eda393615c51899dbb23ec04cfb922521a103aa2f88e7d82610f9e8f` |
| cross | https://images.squarespace-cdn.com/content/v1/6a8a56247364fe0c424e116f/2ca0a6f7-1f41-4a9d-b7c4-2c32ae99872d/kingdom-pathway-illuminated-wooden-cross-church-wall.png?format=1500w | `4f5ec2280ec889ffbaa697ec1821643fd957e7756faf740f3d90395c64db79cf` |
| table | https://images.squarespace-cdn.com/content/v1/6a8a56247364fe0c424e116f/dfa5f370-ec6f-4e05-99b5-2ac73a3d91b8/kingdom-pathway-man-black-branded-shirt-gesturing-consultation.png?format=1500w | `719450d48d07ba7b6ad8517c29485ba1a302e2a96bfc90d3cabdc2be7091abac` |
| brand | https://images.squarespace-cdn.com/content/v1/6a8a56247364fe0c424e116f/dd19f723-e071-4b3d-8ba7-df1b242e9650/4E0D0807-C36C-4B1C-AACA-9DEC86BA4367.png?format=1500w | `f79603c98f987a4ab1a7d6a97e019753283bde4d837918478a783417d839b133` |

Generated concept artwork from imagegen, stored under `C:\Users\ranve\.codex\generated_images\01a2c459-11f5-76d2-8028-1d9ffb7f5aa0\`. Reviewed and tested as local WebP images. The portrait is fictional and must not be presented as a participant. No endorsement or testimony is implied.

| Use | Source filename | PNG SHA-256 |
| --- | --- | --- |
| B landscape, desktop and mobile | exec-cbf1a603-e319-43b3-9f16-4ec92b1e3658.png | `67f80a2d9d323f9c3ff88bf66bb2ffe82168a4af6121a6c6e2efc25cc1751adb` |
| B walking illustration | exec-a3b28aa3-9a9b-48e7-86b0-f90a0fc2fe45.png | `a4ab99f777b7c8f33028e7e73d78230f977f28749c73da6ae3cc24b1e4ca90b1` |
| C portrait, desktop and mobile | exec-0c22b2b1-19dc-44e6-9f20-0ec1ff1d1a30.png | `e1f9ae1b2e4ceee2bbf16d6d236aed90be8b80e3e875e118ac43e421367a131c` |

Fonts reviewed and adopted locally. WOFF2 assets tested in Chromium. SIL OFL copies included with the build.

| Source | Use | SHA-256 |
| --- | --- | --- |
| `apps/web/src/styles/fonts/inter-latin-wght-normal.woff2` | All three designs | `3100e775e8616cd2611beecfa23a4263d7037586789b43f035236a2e6fbd4c62` |
| `apps/kingdom-pathway/assets/inter-LICENSE.txt` | Inter license | `3b0a5fca3d17942cde889069889dedbbbd075e9b599968c82a95f4d944e9b345` |
| https://cdn.jsdelivr.net/npm/@fontsource/newsreader@6.0.2/files/newsreader-latin-400-normal.woff2 | A headings and comparison | `f66ba92c7051dd56fc4d0c874005ba05c64c7a62046fffc43b88e8322c002c07` |
| https://cdn.jsdelivr.net/npm/@fontsource/newsreader@6.0.2/files/newsreader-latin-400-italic.woff2 | A and comparison italics | `8fdf33c9028dac54b185ab3890b5c69e1027da0aff5fb2672efebe226578eefd` |
| https://cdn.jsdelivr.net/npm/@fontsource/newsreader@6.0.2/LICENSE | Newsreader license | `806bdd7d159dc2965b41a80078851b8a549b97103f0b64519849aa662b371297` |
| https://cdn.jsdelivr.net/npm/@fontsource/fraunces@6.0.2/files/fraunces-latin-600-normal.woff2 | B headings | `ef3b0547a9b67bd3f56b6dd11b6ea2265182dac7925feae59a49998189e63a47` |
| https://cdn.jsdelivr.net/npm/@fontsource/fraunces@6.0.2/LICENSE | Fraunces license | `bdf4c22802eaf804f998195871c6b8938aac2ac14b2d78a8bd66a6f1eced833b` |

#### Local test record

Baseline `13e8fc43d72dd4748fedb888246b7f17db5e32bc` plus working tree. FFmpeg 6.1.1-3ubuntu5, Node 22.22.2, Playwright 1.61.1, Chromium 149.0.7827.55, @axe-core/playwright 4.10.2 and axe-core 4.10.3. Run `node apps/kingdom-pathway/verify.mjs`. All 25 pages at 320, 390, 768, 1024 and 1440 CSS pixels passed width and link checks. The selected WCAG 2.0/2.1 A/AA axe checks passed at 390 and 1440 after darkening A's small gold labels. Internal navigation in each flow kept a single document, with Back/Forward, program anchors, inquiry, giving and review controls tested on desktop and phone viewports. No live transactions, real devices or editor integrations tested.

Cold encoded resource body bytes including forced lazy images at 390 / 1440 CSS pixels were A 284431 / 284431, B 303668 / 468428, C 161658 / 228100. Local measurement only. For each digest below, use repository-relative paths sorted with `LC_ALL=C sort -z`, then `xargs -0 sha256sum | sha256sum`.

- `apps/kingdom-pathway/` top-level JS, MJS and CSS source digest `e11aeebd53699a70c2711022061e57ce423622507bedc1813e2b9e63c6f6f456`.
- `apps/kingdom-pathway/dist/` all files digest `0f999e636dc88d3f8b7c937bea4afb1561c79db8b37537631e1ca7badd544e76`.

#### 2026-12-30 UTC · Shepherd refinement

The reviewer selected A for further work and requested the generated path image. Adopted the B landscape source above (`exec-cbf1a603-e319-43b3-9f16-4ec92b1e3658.png`, same SHA-256) for A's Matthew 6:33 section as well. Retained the mentoring photograph and tested an ink blue palette in place of olive. Local preview only. Confirm the direction before sharing.

Same toolchain and digest method as above. `verify.mjs` passed across 25 pages and five widths, including navigation, forms, and selected axe checks. Visually reviewed the illustrated section on desktop, tablet and phone layouts. A homepage resource bodies including lazy images measured 357132 bytes at 390px and 521892 at 1440px. Source digest `a0c14f6a0363ce88b82477626d2dbfd6ebb43a570519195fc3737dc32a0e5b5e`. Build digest `483a45ab9c87720e2545b3542a229d544ab91ed04a00b2273c7221355d03f069`.

#### 2026-12-30 UTC · Shepherd dark background

Received and reviewed `codex-clipboard-eb844c28-85ac-4e78-86b7-918e59488fd8.png` (SHA-256 `2b91f5b92b4b195acc4d51f6ad403f85412c4b30686512922cc451373c544103`) as a reference for the olive cast at the top of the local preview. The user confirmed a dark-mode add-on and requested an intentionally dark background. Chrome displayed #251f0b before the change. Adopted #101f31 with ivory text for A. Verified the new background in the user's Chrome tab and in isolated Chromium, including a new background regression check across all eight A routes at five widths. Same toolchain as above. Full verification passed. Source digest `bf964812f01dae27fe02c15150460ab0deefcb65a816256fa9a6840bebf384a9`. Build digest `67ef0226396a6dd8ca55146b627940f78d77a0712a23cbafd89ab03b7ff8a1a7`. Screenshot retained as reference only.

#### 2026-12-30 UTC · The Grove

Adopted A’s inner-page layouts and B’s home sections for a separate fourth concept at `http://127.0.0.1:4277/grove/`. Reused the valley artwork (`exec-cbf1a603-e319-43b3-9f16-4ec92b1e3658.png`) and the previously reviewed brand, mark, mentor, table and Bible sources above. No new external assets. Local review only.

Tested deep green and cream (#f5ecd9) at five viewport widths. All 33 pages, 118 links, the selected axe checks and mobile and desktop interaction tests passed with the same toolchain and digest method. Verified program deep links, About, return navigation, the collapsed mobile switcher and Windows loopback access. D measured 356471 / 521231 cold resource body bytes at 390 / 1440 pixels. Source digest `6ed29a03b2311a588bbda22f8aaab97663947b9d52e17f0f422372fcfd92d93b`. Build digest `5f3d5ef8eb9ec78f58691908fd8ba4a81bc38bc6c6131e3d19c1f0c354d0c4d1`.

#### 2026-12-30 UTC · Grove header and mobile illustration

Received and reviewed both screenshots on 2026-12-30 UTC. Adopted for the local D layout only.

- `codex-clipboard-b13b9750-67e2-4cfc-95b0-de04c83e073e.png` (SHA-256 `bee5d45b0bead7af861920b5d2fa12c543d66fcdb02964abf90f072186609721`) showed the header rule. Tested its removal and larger navigation links at 901, 1101 and 1440 CSS pixels. Donate styling unchanged.
- `codex-clipboard-f7126e74-171a-4bee-943e-6c10ac162214.png` (SHA-256 `e43775c1670227d6cd8c1e61a4610b8f9c18c65bb07184eeddcee60d5cf345b8`) showed the narrow menu control and faded tree. Tested the 44 × 44 menu, raised landscape and adjusted gradient at 320, 390, 518 and 720 CSS pixels.

Same tooling and digest method as above. Full local verification passed across 33 pages. Source digest `b5254b439014f5907cca4ec5f2f0a17766905a0b667149da4079f423b13c0d18`. Build digest `760442e2e5410acd285f00e18f64ab598643a7a25f0505a66b23d2d7b8eeb078`. Ready for local review.

#### 2026-12-30 UTC · Single local version

Adopted The Grove as the sole local preview. The main URL and `/grove/` serve the same home page. Verified on Windows that the previous A, B and C routes return 404. Retired the comparison UI and the unused cross, study, dawn and walk image derivatives. Earlier asset records remain for provenance. No external deployment.

Same test toolchain and digest method as above. The eight distinct pages plus the home alias passed layout and link checks at five widths. Checked navigation, local forms, the selected axe rules and CSS opacity during scroll and with reduced motion. Verified the 480 ms fallback by disabling the scroll animation feature query in a Chromium test with the site script omitted. No native legacy browser test. Source digest `346970255bd214430da35a308d15a67426ae6e357aee23ee1ef8adf569aca95a`. Build digest `70ecdb38cc84bb3ed3da20610c69b4964bd2323ea1ea6f8eeca0f90409a97973`.

#### 2026-12-30 UTC · CSS entrance motion

Reviewed local references at baseline `13e8fc43d72dd4748fedb888246b7f17db5e32bc` for the requested gallery-style entrances. The 800 ms timing from `apps/web/src/features/shopify/ShopifyLanding.module.css` was adopted. Its upward motion and the observer in `apps/web/src/features/shopify/ShopifyLanding.tsx` were excluded. Reviewed the shorter fade in `apps/web/src/components/motionsites/FlorenHorizon.module.css` as an alternative. No changes or separate runtime checks on those gallery examples.

Tested the local Grove build with the same tooling and digest method. Verified partial opacity and negative vertical offset followed by full opacity and zero offset on both the opening title and a lower section at 390 and 1440 CSS pixels. Tested CSS timed triggers, the view timeline fallback and a load-only fallback by varying feature queries in Chromium with the site script omitted. No separate legacy browser tested. Reduced motion, navigation, forms and the full responsive suite passed. Source digest `5a6601277c4f0563a5cef981c1b578fa25a6caa88e7648ce620b41a0fc810eac`. Build digest `a590d5fe5a1a189eb5cb7382c347888dd305c60b3318289c5c1a3cdf251ad1f1`.

#### 2026-12-30 UTC · Homepage motion and isolated Cloudflare preview

| Source | Received or accessed (UTC) | Intended use | Verification and test status | Decision |
| --- | --- | --- | --- | --- |
| https://developers.cloudflare.com/pages/get-started/direct-upload/ | 2026-12-30 | Deploy only the static output | Reviewed. Local build and asset manifest checked. Tested the upload via the reconnected Cloudflare connector. | Adopted Direct Upload in a new project. |
| https://developers.cloudflare.com/pages/configuration/preview-deployments/ | 2026-12-30 | Branch alias and public preview access | Reviewed. Tested both generated URLs over HTTPS without a login. | Adopted the review branch. Indexing is discouraged, access is public. |
| https://review.kingdom-pathway-review-mlz8tk.pages.dev/ | 2026-12-30 | Reusable preview link | Tested. HTTP 200. All 25 files matched local bytes and every HTML response included noindex. Browser suite passed. | Adopted for review. |
| https://6b1484b0.kingdom-pathway-review-mlz8tk.pages.dev/ | 2026-12-30 | Fixed reference for this build | Tested. HTTP 200 with homepage hero and noindex. Cloudflare reported preview deployment `6b1484b0-5709-40fa-a4a6-a0192dd32531` successful on `review` with no production deployment. | Retain as the original preview for comparisons. |

Source digest `a9628f76ba804df8bb0a7d75215502aabbaaa232d162e8c903b5b92906d9a42c`. Build digest `733d51ef1832eb43cc44f583c53351ec79cf9d019250d1c262a7feed74ef850d`. Same local digest method as above. Upload manifest used the file hashing convention of Wrangler 4.103.0 with blake3-wasm 2.1.5.

Local and deployed branch tests used Node 22.22.2, Playwright 1.61.1, Chromium 149.0.7827.55 and axe 4.10.3. Checked eight pages plus the home alias and 32 links at 320, 390, 768, 1024 and 1440 CSS pixels. At 390 and 1440 verified home title and lower entrances, reduced motion, immediate inner pages, navigation history and simulated form flows. Cold homepage resource bodies measured 310237 and 474997 bytes on the preview respectively. No production site changes or live submissions.
