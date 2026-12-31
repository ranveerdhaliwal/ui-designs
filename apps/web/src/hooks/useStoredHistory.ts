import { readInitial, usePersistence } from './useStoredState';
import { useState } from 'react';
import { useHistoryState } from './useHistoryState';
/** Persist the committed editor value before paint, without a second state mirror. */
export function useStoredHistory<T>(
  key: string,
  initial: T,
  validate: (value: unknown) => value is T,
) {
  const [start] = useState(() => readInitial(key, initial, validate));
  const history = useHistoryState(start.value);
  const persisted = usePersistence(key, start, history.value);
  return { ...history, persisted };
}
