# Eight experiments with Three.js

Start the app with `pnpm dev`. Open the gallery at the printed URL and append one of the fragments below. All artwork comes from procedural geometry, locally drawn textures and the gallery’s own previews. The button with a downward arrow saves the rendered canvas as a PNG. The gauge reduces drawing resolution.

| | Try this |
|---|---|
| ![Apartment cutaway](../apps/web/public/previews/small/the-apartment.webp) | **The Apartment** · `#/the-apartment`<br>Enter the bedroom, open the drawer and follow the print to Paper Worlds. Turn the room toward the window and switch on the lamps. The room list duplicates the 3D targets. |
| ![Butterfly shadow](../apps/web/public/previews/small/shadowplay.webp) | **Shadowplay** · `#/shadowplay`<br>Drag the light away from 45°, then align the beam. Switch to Type and enter up to five characters. Each fragment sits at a different depth along the ray to a sampled stencil point. |
| ![Moon jelly](../apps/web/public/previews/small/abyss.webp) | **Abyss** · `#/abyss`<br>Descend to the whale at 500 m and sweep the torch across the ruins at 1,000 m. The depth labels are stops in a fictional dive. |
| ![Glass stack](../apps/web/public/previews/small/chroma-glass.webp) | **Chroma Glass** · `#/chroma-glass`<br>Try the fluted decanter at different frost levels. Drag the key light. The glass uses physical transmission and dispersion. A layered texture approximates the colored pool of light on the floor. |
| ![Pleated print](../apps/web/public/previews/small/fold.webp) | **Fold** · `#/fold`<br>Scroll or select the crane. Lift its wings and open Letter. Sealing creates a local preview with a text download. Leaving clears the draft. The print, crane and envelope are three staged models with animated creases and hinges. |
| ![Physics typography](../apps/web/public/previews/small/gravity-department.webp) | **Gravity Department** · `#/gravity-department`<br>Reset, select Zero G and launch the type. Throw a parcel or pick a destination in the menu. Rapier simulates planar movement and rotation with box colliders at a fixed 60 Hz. Reduced motion applies discrete steps on command. Dragging uses both axes inside the stage. |
| ![Mountain section](../apps/web/public/previews/small/strata.webp) | **Strata** · `#/strata`<br>Drag across the valley, increase erosion and inspect Section. Meshes and forest placement follow the cut. The fossils, cave and minerals illustrate the exposed face. This is a stylized geological model. |
| ![City at night](../apps/web/public/previews/small/after-hours.webp) | **After Hours** · `#/after-hours`<br>Ride the train, visit the rooftop garden, then select a tower or a district to find a design. The directory uses the live catalogue and excludes After Hours itself. |

[Compare all eight desktop views](review/three-studies.jpg)

## Build another study

- Keep the scene factory at module scope and pass changing state through `SpatialCanvas.settings`. Use `mode="orbit"` for object rotation or `mode="fixed"` when the scene handles dragging. The original studies use classic controls.
- Return a root group, an update function and a shot containing the eye, target and field of view. Frame time is in seconds. A still frame has zero delta. Use `animated: false` for scenes that can sleep between interactions. Set `hover: true` only for passive pointer tracking.
- Use `texture(path)` for cached local images. Use `onDispose` for resources outside the scene graph, including physics worlds and environment targets. The viewer releases geometries, materials, textures, shadows, input listeners and the WebGL context.
- Keep a button, link or range input for actions that would otherwise require selecting a 3D object. Include a meaningful canvas label. Test camera framing at phone width and with reduced motion.
- Add the route in `apps/web/src/router.tsx` and catalogue metadata in `apps/web/src/data/demos.ts`. Generate both preview sizes with `BASE_URL=<dev-url> ONLY_DEMOS=<id> pnpm previews`. When regenerating several, render source images before studies that display them.

## Verification

Run `BASE_URL=<dev-url> pnpm verify:exhibits`. Add `EXHIBIT_WIDTH=390` for a phone viewport or `EXHIBIT_CAPTURES=/tmp/exhibits` for review frames. This browser suite checks pixels after interaction, file contents, navigation and errors. `pnpm verify:spatial` covers the three original studies, lifecycle and WebGL recovery. `pnpm browser:check` runs both against the production build.

Desktop Chromium with software WebGL and emulated screen sizes can expose layout bugs and shader failures. Device performance and battery impact need hardware testing.
