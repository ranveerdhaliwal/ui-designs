# Editor quality

These local adaptations of the Code Foundations 0.1.0 storage and selector patterns have no external dependency. Use a mounted editor per storage key. Read once, validate before accepting data and wait for an actual edit before writing. Retain drafts when storage fails. Keep stable data-testid selectors on rendered components and use roles and labels to verify interactions.

Run pnpm format:check, pnpm check and pnpm browser:check. In Presentations, block the editorial-deck-notes-v1 write, edit speaker notes and verify the warning and downloaded text. Confirm valid notes persist across reload.
