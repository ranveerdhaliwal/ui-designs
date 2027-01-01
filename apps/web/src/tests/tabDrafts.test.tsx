import { type ReactNode } from 'react';
import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { TabDrafts, createTabDrafts } from '@/hooks/tabDrafts';
import { useStoredHistory } from '@/hooks/useStoredHistory';
import { useStoredState } from '@/hooks/useStoredState';

const key = 'tab-draft';
const valid = (v: unknown): v is string => typeof v === 'string';
function tab() {
  const store = createTabDrafts();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <TabDrafts.Provider value={store}>{children}</TabDrafts.Provider>
  );
  return {
    open: () => renderHook(() => useStoredHistory<string>(key, '', valid), { wrapper }),
    notes: () => renderHook(() => useStoredState<string>(key, '', valid), { wrapper }),
    close: () => store.set(key),
  };
}
function block() {
  return vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
    throw Error('full');
  });
}
afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

it('preserves undo and redo, does not write on remount, then clears the draft on save', () => {
  const a = tab(),
    b = tab();
  const first = a.open();
  act(() => first.result.current.set('base'));
  const write = block();
  act(() => first.result.current.set('one'));
  act(() => first.result.current.set('two'));
  act(() => first.result.current.undo());
  first.unmount();
  write.mockClear();
  const second = a.open();
  expect(second.result.current.value).toBe('one');
  expect(second.result.current.canUndo).toBe(true);
  expect(second.result.current.canRedo).toBe(true);
  expect(b.open().result.current.value).toBe('base');
  expect(write).not.toHaveBeenCalled();
  write.mockRestore();
  act(() => second.result.current.redo());
  expect(localStorage.getItem(key)).toBe('"two"');
  expect(second.result.current.recovery.dirty).toBe(false);
  second.unmount();
  localStorage.setItem(key, '"newer"');
  expect(a.open().result.current.value).toBe('newer');
  a.close();
});

it('keeps denied reads ineligible after navigation and discards without writing', () => {
  const a = tab();
  localStorage.setItem(key, '"external"');
  const read = vi.spyOn(localStorage, 'getItem').mockImplementation(() => {
    throw Error('denied');
  });
  const first = a.notes();
  act(() => first.result.current[1]('pending'));
  first.unmount();
  read.mockRestore();
  const write = vi.spyOn(localStorage, 'setItem');
  const second = a.notes();
  expect(second.result.current[0]).toBe('pending');
  act(() => second.result.current[1]('continued'));
  expect(second.result.current[3].dirty).toBe(true);
  act(() => second.result.current[3].discard());
  expect(second.result.current[0]).toBe('external');
  expect(write).not.toHaveBeenCalled();
  act(() => second.result.current[1]('fresh'));
  expect(localStorage.getItem(key)).toBe('"fresh"');
  a.close();
});

it('does not treat a successfully repaired base as corrupt after a later quota failure', () => {
  const a = tab();
  localStorage.setItem(key, '{broken');
  const first = a.notes();
  act(() => first.result.current[1]('repaired'));
  const write = block();
  act(() => first.result.current[1]('pending'));
  first.unmount();
  write.mockRestore();
  const second = a.notes();
  act(() => second.result.current[1]('retry'));
  expect(localStorage.getItem(key + ':recovery')).toBe('{broken');
  expect(localStorage.getItem(key)).toBe('"retry"');
  a.close();
});
