import { Moon, Sun } from 'lucide-react';
import type { Theme } from '../utils/theme';

interface ThemeToggleProps {
  theme: Theme;
  onToggle: () => void;
}

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const isDark = theme === 'dark';
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-stone-200 bg-white text-zinc-600 shadow-2xs transition-colors duration-200 hover:border-stone-300 hover:bg-stone-50 hover:text-zinc-950 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-[#303A34] dark:bg-[#202724] dark:text-[#A0AAA4] dark:hover:border-[#3F4D45] dark:hover:bg-[#262F2B] dark:hover:text-[#F1F5F2] dark:focus:ring-emerald-500/25"
    >
      <Sun
        className={`h-4 w-4 transition-all duration-200 ${
          isDark
            ? 'rotate-0 scale-100 opacity-100 text-emerald-400'
            : '-rotate-90 scale-0 opacity-0'
        }`}
      />
      <Moon
        className={`absolute h-4 w-4 transition-all duration-200 ${
          isDark
            ? 'rotate-90 scale-0 opacity-0'
            : 'rotate-0 scale-100 opacity-100'
        }`}
      />
    </button>
  );
}
