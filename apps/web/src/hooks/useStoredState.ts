import { useLayoutEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';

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
  const last = useRef(start.value),
    base = useRef(start.raw);
  const [persisted, setPersisted] = useState(start.available && !start.unsaved);
  useLayoutEffect(() => {
    if (key !== start.key || Object.is(last.current, value)) return;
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
      onResult?.({ ...start, raw: base.current, value, unsaved: true });
      setPersisted(false);
    }
  }, [key, start, value, onResult]);
  return key === start.key && persisted;
}

/** Storage is an enhancement: blocked, corrupt, or unavailable storage never breaks a demo. */
export function useStoredState<T>(
  key: string,
  initial: T,
  validate: (value: unknown) => value is T,
): [T, Dispatch<SetStateAction<T>>, boolean] {
  const [start] = useState(() => readInitial(key, initial, validate));
  const [value, setValue] = useState<T>(() => start.value);
  const persisted = usePersistence(key, start, value);
  return [value, setValue, persisted];
}
