import { describe, expect, it } from 'vitest';
import {
  getStoredTheme,
  resolveInitialTheme,
  saveTheme,
  THEME_STORAGE_KEY,
} from './theme';

function createMemoryStorage(initial: Record<string, string> = {}) {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
  };
}

describe('Theme preference resolution and persistence', () => {
  it('follows OS system preference on first visit when no manual preference is saved', () => {
    const emptyStorage = createMemoryStorage();
    expect(resolveInitialTheme(emptyStorage, true)).toBe('dark');
    expect(resolveInitialTheme(emptyStorage, false)).toBe('light');
  });

  it('prefers saved manual selection over OS system preference', () => {
    const darkStorage = createMemoryStorage({ [THEME_STORAGE_KEY]: 'dark' });
    expect(resolveInitialTheme(darkStorage, false)).toBe('dark');

    const lightStorage = createMemoryStorage({ [THEME_STORAGE_KEY]: 'light' });
    expect(resolveInitialTheme(lightStorage, true)).toBe('light');
  });

  it('ignores corrupted storage values and falls back to OS preference', () => {
    const badStorage = createMemoryStorage({ [THEME_STORAGE_KEY]: 'sepia' });
    expect(getStoredTheme(badStorage)).toBeNull();
    expect(resolveInitialTheme(badStorage, true)).toBe('dark');
  });

  it('persists manual theme selections cleanly', () => {
    const storage = createMemoryStorage();
    saveTheme('dark', storage);
    expect(getStoredTheme(storage)).toBe('dark');
    saveTheme('light', storage);
    expect(getStoredTheme(storage)).toBe('light');
  });
});
