import { createContext } from 'react';
import type { Initial } from './useStoredState';

export type Position = { id: string; index: number };
export type Draft<T> = {
  start: Initial<T>;
  past: T[];
  future: T[];
  position?: Position;
};

// Scope to the app above its routes. Only failed edits live here, never clean snapshots.
export function createTabDrafts() {
  const pending = new Map<string, Draft<unknown>>();
  function warn(event: BeforeUnloadEvent) {
    event.preventDefault();
    event.returnValue = true;
  }
  return {
    read<T>(key: string, valid: (value: unknown) => value is T): Draft<T> | undefined {
      const draft = pending.get(key);
      if (!draft) return;
      const { start, past, future } = draft;
      if (!valid(start.value) || !past.every(valid) || !future.every(valid)) return;
      return { ...draft, start: { ...start, value: start.value }, past, future };
    },
    set(key: string, draft?: Draft<unknown>) {
      if (draft) pending.set(key, draft);
      else pending.delete(key);
      if (pending.size) window.addEventListener('beforeunload', warn);
      else window.removeEventListener('beforeunload', warn);
    },
    select(key: string, position: Position) {
      const draft = pending.get(key);
      if (draft) draft.position = position;
    },
  };
}

export const TabDrafts = createContext<ReturnType<typeof createTabDrafts> | null>(null);
