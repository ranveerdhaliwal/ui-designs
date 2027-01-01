# Editor quality

These are local adaptations of Code Foundations. The app needs no other checkout to run.

## Storage and history

Mount a fresh editor for each storage key. Validate the full record before using it. The initial read distinguishes absent, valid, malformed and blocked data. Opening an editor, switching themes or focusing a field must produce zero writes.

The first edit after a malformed read copies the original bytes to the same key with a `:recovery` suffix. If backup fails or a different recovery copy already exists, keep the draft in memory. A blocked read disables writes for that mount. Retry by reloading after exporting the draft. Before a write, compare the latest stored bytes to the last known base. If they differ, keep the newer record and expose the local draft for recovery. This catches intervening changes. Simultaneous cross-tab writes still require a transactional store for a guarantee.

Use `useStoredState` for single snapshots and `useStoredHistory` for committed edits. Group continuous gestures with a stable name. Undo, redo and reset affect committed state. Keep derived UI state outside history. Retain up to 60 undo points and clear redo on a new branch. Maintain a recovery path when saving fails. Never treat edits as durable based only on the rendered input.

## Verification

Run `pnpm format:check`, `pnpm check` and `pnpm browser:check`. With a local preview set BASE_URL to its /ui-designs/ root and run `node scripts/verify-editor.mjs` for the speaker-note contract. Browser tests use isolated contexts.

- Type notes on two slides, reload and verify the original text. Block writes only to `editorial-deck-notes-v1`. Check the warning, unchanged stored record and downloaded text for both slides. Compare a stale edit against a newer edit in a second tab.
- Exercise undo, redo, a fresh edit and reopen in an editor. Inspect downloaded bytes for the expected content. Exercise a malformed record, blocked initial read, denied writes and explicit recovery.
- Check selector stability on each mounted feature. Use accessible names and the rendered host to disambiguate repeat controls. Check keyboard navigation and warnings with the notes panel open at both narrow and wide widths.

## Review drafts

A failed save keeps the draft, selected study and last confirmed storage bytes in this tab across Gallery, Components and history navigation. The tab warns on unload while there is an unsaved review. Export JSON before closing. Intentional discard reloads current storage and never writes the draft. The editor browser suite covers quota failure, intervening writes, navigating away and back, export and discard.
