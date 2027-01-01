import { useRecord, usePersistence } from './useStoredState';
import { useHistoryState } from './useHistoryState';
/** Persist the committed editor value before paint, without a second state mirror. */
export function useStoredHistory<T>(
  key: string,
  initial: T,
  validate: (value: unknown) => value is T,
) {
  const { record, remember, recovery } = useRecord(key, initial, validate);
  const { past, future, ...history } = useHistoryState(record.start.value, record);
  const persisted = usePersistence(key, record.start, history.value, (draft) =>
    remember(draft, past, future),
  );
  return { ...history, persisted, recovery: recovery(history.reset) };
}
