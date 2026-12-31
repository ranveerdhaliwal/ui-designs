import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useStoredState } from './useStoredState';

const useNotes = () => useStoredState('test-notes', '', (v): v is string => typeof v === 'string');

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

it('loads and updates a stored value', () => {
  localStorage.setItem('test-notes', '"draft"');
  const { result } = renderHook(useNotes);
  expect(result.current[0]).toBe('draft');
  act(() => result.current[1]('revised'));
  expect(localStorage.getItem('test-notes')).toBe('"revised"');
});

it('keeps the edited value in memory when storage refuses a write', () => {
  vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
    throw new Error('full');
  });
  const { result } = renderHook(useNotes);
  act(() => result.current[1]('draft'));
  expect(result.current[0]).toBe('draft');
  expect(result.current[2]).toBe(false);
});

it('does not rewrite saved data on mount or erase a malformed original', () => {
  localStorage.setItem('test-notes', '{broken');
  const { result } = renderHook(useNotes);
  expect(localStorage.getItem('test-notes')).toBe('{broken');
  expect(result.current[2]).toBe(false);
  act(() => result.current[1]('replacement'));
  expect(localStorage.getItem('test-notes')).toBe('"replacement"');
});
