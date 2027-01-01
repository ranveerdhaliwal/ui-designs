import { useSyncExternalStore } from 'react';

// Re-read on OS preference changes, including while a scene is mounted.
const preference =
  typeof window === 'undefined'
    ? undefined
    : window.matchMedia?.('(prefers-reduced-motion: reduce)');
function subscribe(update: () => void) {
  preference?.addEventListener('change', update);
  return () => preference?.removeEventListener('change', update);
}
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => preference?.matches ?? false,
    () => true,
  );
}
