import { TabDrafts, type Draft, type Position } from './tabDrafts';
import {
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';

export type Initial<T> = {
  unsaved?: boolean;
  key: string;
  value: T;
  // null is absent. undefined means we could not read the record at all.
  raw: string | null | undefined;
  available: boolean;
};

export function readInitial<T>(
  key: string,
  initial: T,
  valid: (value: unknown) => value is T,
): Initial<T> {
  let raw: string | null | undefined;
  try {
    raw = localStorage.getItem(key);
    if (raw === null) return { key, value: initial, raw, available: true };
    const parsed: unknown = JSON.parse(raw);
    if (valid(parsed)) return { key, value: parsed, raw, available: true };
  } catch {
    // A failed read has no trustworthy base. Malformed bytes can be backed up.
  }
  return { key, value: initial, raw, available: false };
}

function keepOriginal(key: string, raw: string) {
  const recovery = key + ':recovery';
  const copy = localStorage.getItem(recovery);
  if (copy === null) localStorage.setItem(recovery, raw);
  return localStorage.getItem(recovery) === raw;
}

/** Mount one editor per key. Only committed edits may write, including under StrictMode. */
export function usePersistence<T>(
  key: string,
  start: Initial<T>,
  value: T,
  onResult?: (draft: Initial<T> | undefined) => void,
) {
  const source = useRef(start);
  const last = useRef(start.value),
    base = useRef(start.raw);
  const [persisted, setPersisted] = useState(start.available && !start.unsaved);
  useLayoutEffect(() => {
    if (key !== start.key) return;
    // Explicit discard loads the latest base and resets the editor in one commit.
    if (source.current !== start) {
      source.current = start;
      base.current = start.raw;
      last.current = start.value;
      setPersisted(start.available && !start.unsaved);
    }
    if (Object.is(last.current, value)) return;
    last.current = value;
    try {
      const raw = JSON.stringify(value);
      if (raw === undefined || base.current === undefined) throw new Error('Unknown storage base');
      const current = localStorage.getItem(key);
      // Compare the original bytes including whitespace. localStorage has no atomic
      // compare-and-swap, so this detects intervening edits, not simultaneous writes.
      if (current !== base.current && current !== raw) throw new Error('Storage changed');
      if (
        !start.available &&
        typeof start.raw === 'string' &&
        current === start.raw &&
        !keepOriginal(key, start.raw)
      )
        throw new Error('Previous recovery copy exists');
      if (current !== raw) localStorage.setItem(key, raw);
      base.current = raw;
      onResult?.(undefined);
      setPersisted(true);
    } catch {
      // Return the last confirmed bytes too. A remount must not silently
      // authorize our draft to replace a value written by another tab.
      onResult?.({
        ...start,
        raw: base.current,
        value,
        unsaved: true,
        // After repairing bad bytes the last successful write is a valid base.
        available: start.available || base.current !== start.raw,
      });
      setPersisted(false);
    }
  }, [key, start, value, onResult]);
  return key === start.key && persisted;
}

export interface Recovery {
  dirty: boolean;
  position?: Position;
  select: (position: Position) => void;
  discard: () => void;
}

export function useRecord<T>(key: string, initial: T, valid: (v: unknown) => v is T) {
  const drafts = useContext(TabDrafts);
  const [record, load] = useState<Draft<T>>(
    () =>
      drafts?.read(key, valid) ?? {
        start: readInitial(key, initial, valid),
        past: [],
        future: [],
      },
  );
  const [dirty, mark] = useState(!!record.start.unsaved);
  function remember(start: Initial<T> | undefined, past: T[] = [], future: T[] = []) {
    mark(!!start);
    drafts?.set(key, start ? { start, past, future } : undefined);
  }
  function recovery(reset: (value: T) => void): Recovery {
    return {
      dirty,
      ...(record.position ? { position: record.position } : {}),
      select: (position) => drafts?.select(key, position),
      discard() {
        if (key !== record.start.key || !dirty) return;
        const start = readInitial(key, initial, valid);
        remember(undefined);
        load({ start, past: [], future: [] });
        reset(start.value);
      },
    };
  }
  return { record, remember, recovery };
}

/** Storage is an enhancement: blocked, corrupt, or unavailable storage never breaks a demo. */
export function useStoredState<T>(
  key: string,
  initial: T,
  validate: (value: unknown) => value is T,
): [T, Dispatch<SetStateAction<T>>, boolean, Recovery] {
  const { record, remember, recovery } = useRecord(key, initial, validate);
  const [value, setValue] = useState<T>(() => record.start.value);
  const persisted = usePersistence(key, record.start, value, remember);
  return [value, setValue, persisted, recovery((next) => setValue(() => next))];
}
