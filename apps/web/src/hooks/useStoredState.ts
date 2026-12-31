import { useLayoutEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';

export function readInitial<T>(key: string, initial: T, valid: (value: unknown) => value is T) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return { key, value: initial, available: true };
    const parsed: unknown = JSON.parse(raw);
    if (valid(parsed)) return { key, value: parsed, available: true };
  } catch {
    // Never replace a failed read with an automatic write.
  }
  return { key, value: initial, available: false };
}

/** Mount one editor per key. Only committed edits may write, including under StrictMode. */
export function usePersistence<T>(
  key: string,
  start: { key: string; value: T; available: boolean },
  value: T,
) {
  const last = useRef(start.value);
  const [persisted, setPersisted] = useState(start.available);
  useLayoutEffect(() => {
    if (key !== start.key || Object.is(last.current, value)) return;
    last.current = value;
    try {
      const raw = JSON.stringify(value);
      if (raw === undefined) throw new Error('Unsupported value');
      localStorage.setItem(key, raw);
      setPersisted(true);
    } catch {
      setPersisted(false);
    }
  }, [key, start.key, value]);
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
