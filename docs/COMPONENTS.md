# Copying a pattern into another app

Open **Component library** from the gallery, or go to `#/components`. Choose a source file, use the local import links to inspect its dependencies, then copy a single file or download the source set as JSON. Use the UI group for live examples. Search for `Example.tsx` for their call sites. SlideDeck opens the full study so the browser never attaches a second deck to the same shortcuts and notes.

The JSON contains `entry`, a `files` map keyed by paths relative to `apps/web/src`, package names, detected asset paths and handoff notes. Read the file map before copying the relevant files. No installer or package release is involved.

## Choose a starting point

| Need | Start in `apps/web/src` | Check when adapting |
| --- | --- | --- |
| Button or disclosure | `components/ui/Button.tsx`, `Accordion.tsx` | Preserve native semantics. Opt into submit explicitly. Test both keyboard and pointer. |
| Settings | `Slider.tsx`, `SegmentedControl.tsx` | Format units once. Supply distinct option values and an accessible group name. Try Home, End and arrow keys. |
| Overlay or artwork | `Dialog.tsx`, `ArtworkViewer.tsx`, `DemoAction.tsx` | Keep the native modal and focus return. Supply accurate alt text. DemoAction previews a local form. |
| Workspace | `Panel.tsx`, `EditorToolbar.tsx`, `Workflow.tsx` | Keep history state in the parent. Workflow uses sample records and timers. Connect real actions separately. |
| Document or in-page link | `SlideDeck.tsx`, `SectionLink.tsx` | Give each product its own notes key. The deck has window-level keyboard shortcuts. Keep one active deck. Supply a unique target ID for SectionLink. |
| Mobile navigation | `Responsive.tsx` | BottomNav belongs inside MobileContainer. Pass an onSelect callback per item and set the current page in the parent. Items without actions are disabled. |
| Typography and texture | `Typography.tsx`, `VintageTexture.tsx`, `Glassmorphism.tsx`, `Gradients.tsx` | Check heading level, font fallback, contrast over art, reduced motion and blur cost. Verify asset permissions. |
| Motion | `TextEffects.tsx`, `features/originkit/components/`, `features/originkit/motion.ts` | Copy `hooks/useReducedMotion.ts` for live system preference changes. The solver works independently. Its time argument is seconds and durationMs is milliseconds. Preserve velocity when reversing. Call stop on teardown. |
| Graphics | `GraphicsBoundary.tsx`, `lib/animation.ts`, `components/origins/` | Keep a usable no-WebGL path. Dispose resources. Check offscreen suspension, resize and static rendering. |
| Forms and illustrations | `components/motionsites/` | Replace art and opt into real callbacks. Exercise failure, retry, pending state and stale completion. |
| Recovery | `components/ui/DraftRecovery.tsx`, `hooks/tabDrafts.ts` | Create the tab store above the router. Describe all fields in the exported value, especially private notes and filtered records. Confirm discard and test two dirty keys at once. |
| History and persistence | `hooks/useStoredHistory.ts`, `useStoredState.ts`, `useAsyncAction.ts` | Adapt keys, schema, backup and conflict handling. Copy the failure tests too. See [editor quality](EDITOR_QUALITY.md). |
| Discovery | `components/gallery/`, `data/demos.ts`, `pages/HomePage/` | These depend on the router and collection context. Use stable record identities for focus and bookmarks. |

Paths without a folder in the first nine rows refer to `components/ui/`.

## Integration checks

1. Keep the file tree or rewrite relative imports and the `@/` alias. Import CSS Modules alongside their component. Inspect `styles/tokens.css` and `styles/index.css` before carrying global rules into another app. Map semantic colors, spacing, focus and typography to the destination.
2. Check versions in [the web manifest](../apps/web/package.json) and the lockfile. The library follows literal module imports and re-exports. Vite globs, raw loaders, worker URLs, global styles, runtime assets, fonts and the Wet Paint iframe can require additional setup. Source JSON contains code, not binary assets. Use the repository as the authority.
3. Keep data-testid values on real elements. Scope repeated controls to an item or container. Test meaningful behavior by role or label. Include failure, blocked storage and interrupted actions where applicable.
4. Review the smallest supported screen and the widest useful layout. Compare focus, motion preferences, CPU work after dismissal and exports. Start with this repository's tests in `apps/web/src/tests/` and `scripts/`, then exercise the destination's real form and routing context.

## Maintaining the library

The catalogue is lazy. Vite ships the matching frontend source as readable chunks. Keep private material outside the public source paths. Check `features/review/catalog.ts` when changing the directory layout. A new shared UI file should have a small example in `features/review/Example.tsx` and browser coverage in `scripts/verify-components.mjs`.

Run `pnpm check` for control IDs, capture inventory, types, lint, unit coverage and the production build. Run `pnpm browser:check` to exercise the built app. UI examples render at 390, 768 and 1440 pixels. The tests also read the real CSS module source from the production assets.
