export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'fynvoro-theme';

export function isValidTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}

export function getStoredTheme(storage?: Pick<Storage, 'getItem'> | null): Theme | null {
  try {
    const store = storage !== undefined ? storage : typeof window !== 'undefined' ? window.localStorage : null;
    if (!store) return null;
    const raw = store.getItem(THEME_STORAGE_KEY);
    return isValidTheme(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function saveTheme(theme: Theme, storage?: Pick<Storage, 'setItem'> | null): void {
  try {
    const store = storage !== undefined ? storage : typeof window !== 'undefined' ? window.localStorage : null;
    store?.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage write errors in restricted browsing modes
  }
}

export function getSystemTheme(prefersDark?: boolean): Theme {
  if (typeof prefersDark === 'boolean') {
    return prefersDark ? 'dark' : 'light';
  }
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export function resolveInitialTheme(
  storage?: Pick<Storage, 'getItem'> | null,
  prefersDark?: boolean,
): Theme {
  const stored = getStoredTheme(storage);
  if (stored) return stored;
  return getSystemTheme(prefersDark);
}

export function applyThemeToDocument(theme: Theme): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;

  const themeColorMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (themeColorMeta) {
    themeColorMeta.content = theme === 'dark' ? '#101312' : '#059669';
  }
}
