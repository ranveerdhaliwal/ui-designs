import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useStoredState } from './useStoredState';
import { useStoredHistory } from './useStoredHistory';

const key = 'isolated-editor';
const valid = (v: unknown): v is string => typeof v === 'string';
const useDocument = () => useStoredState(key, '', valid);
afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

it('keeps the last successful revision after a failed update and an intervening write', () => {
  const { result } = renderHook(useDocument);
  act(() => result.current[1]('saved'));
  const write = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
    throw Error('quota');
  });
  act(() => result.current[1]('pending'));
  write.mockRestore();
  localStorage.setItem(key, '"other"');
  act(() => result.current[1]('more'));
  expect(result.current[2]).toBe(false);
  expect(localStorage.getItem(key)).toBe('"other"');
});

it('preserves malformed bytes before the first explicit replacement', () => {
  localStorage.setItem(key, '{broken');
  const { result } = renderHook(useDocument);
  expect(localStorage.getItem(key)).toBe('{broken');
  act(() => result.current[1]('new'));
  expect(localStorage.getItem(key + ':recovery')).toBe('{broken');
  expect(localStorage.getItem(key)).toBe('"new"');
});
it('does not replace an unreadable record after a denied read', () => {
  localStorage.setItem(key, '"keep"');
  const read = vi.spyOn(localStorage, 'getItem').mockImplementation(() => {
    throw Error('denied');
  });
  const { result } = renderHook(useDocument);
  read.mockRestore();
  act(() => result.current[1]('work'));
  expect(result.current[0]).toBe('work');
  expect(result.current[2]).toBe(false);
  expect(localStorage.getItem(key)).toBe('"keep"');
});
it('keeps history and another writer’s committed record on conflict', () => {
  const { result } = renderHook(() => useStoredHistory<string>(key, '', valid));
  act(() => result.current.set('first'));
  localStorage.setItem(key, '"second"');
  act(() => result.current.set('third'));
  expect(result.current.value).toBe('third');
  expect(result.current.persisted).toBe(false);
  act(() => result.current.undo());
  expect(result.current.value).toBe('first');
  act(() => result.current.redo());
  expect(result.current.value).toBe('third');
  expect(localStorage.getItem(key)).toBe('"second"');
});
it('protects a previous recovery copy and retries a refused edit on later edits', () => {
  localStorage.setItem(key, '{old');
  localStorage.setItem(key + ':recovery', 'first recovery');
  const { result } = renderHook(useDocument);
  act(() => result.current[1]('replacement'));
  expect(localStorage.getItem(key + ':recovery')).toBe('first recovery');
  expect(localStorage.getItem(key)).toBe('{old');
  expect(result.current[2]).toBe(false);
  localStorage.removeItem(key + ':recovery');
  act(() => result.current[1]('another edit'));
  expect(localStorage.getItem(key)).toBe('"another edit"');
});
