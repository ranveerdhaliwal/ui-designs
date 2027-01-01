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

## Drafts across navigation

Create one `createTabDrafts()` store per application root and mount `TabDrafts.Provider` above the router, as in [main.tsx](../apps/web/src/main.tsx). Keep one mounted writer per key. A failed write retains the draft and its last confirmed storage bytes across internal links and Back. Stored history also retains the undo and redo stacks. Reviews remember the selected study and presentations remember the theme and slide. Returning to an editor never upgrades the draft's revision or initiates a write.

`useStoredState` returns recovery controls as its fourth value. `useStoredHistory` exposes them as `recovery`. Show recovery actions when `dirty` is true. An initial read failure alone is a storage warning. A later successful edit clears only that key. After confirmation, `discard()` loads the current stored value or the initial fallback and clears the local history without writing. For an unapplied sprite layer, cancel leaving and apply the layer first.

These drafts live in memory. The browser may ask before unloading while any draft remains. Export before closing or reloading. The browser may suppress a prompt, particularly on mobile. Discarding one draft must leave the warning active for other dirty keys.

## Export scope

| Action | What the download contains |
| --- | --- |
| Review JSON | Notes and ratings across all studies |
| Speaker notes | All slides in the selected theme. Export each edited theme before discarding all notes |
| Draft JSON | The current value for one key. Undo history and recovery bytes stay out of the file |
| Workspace | Draft JSON includes private notes and filtered rows. CSV includes the filtered list without working notes |
| BotLab project | Editable character and custom parts. Use the PNG sprite to share a flattened image |
| Print recipe | Settings and colors. Retain the original file separately and reopen it when returning to the studio |
| Journal | Name, start date and all check-ins |

A download never clears a draft. Keep the tab open if export fails. Only use an application's import action for a format it supports.

Run `scripts/verify-editor.mjs` against a production preview to verify simultaneous drafts, changed revisions, navigation, canceled discard, interrupted imports, download failures and the contents of real files. [Tab draft tests](../apps/web/src/tests/tabDrafts.test.tsx) cover denied reads, retry after repairing a record, and history recovery.
