import { RotateCcw, Sparkles } from 'lucide-react';
import type { Theme } from '../utils/theme';
import { BrandLogo } from './BrandLogo';
import { ExportActions, type ExportState } from './ExportActions';
import { ThemeToggle } from './ThemeToggle';

interface NavbarProps {
  theme: Theme;
  onToggleTheme: () => void;
  exportState: ExportState;
  onLoadSample: () => void;
  onReset: () => void;
  onDownloadPdf: () => void;
  onDownloadPng: () => void;
  onPrint: () => void;
}

export function Navbar({
  theme,
  onToggleTheme,
  exportState,
  onLoadSample,
  onReset,
  onDownloadPdf,
  onDownloadPng,
  onPrint,
}: NavbarProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-stone-200/80 bg-white/90 backdrop-blur-md transition-colors duration-200 dark:border-[#303A34] dark:bg-[#181D1B]/90">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-2 px-3.5 sm:gap-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <BrandLogo className="h-8 w-8 shrink-0 drop-shadow-[0_1px_2px_rgba(5,150,105,0.22)]" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[15px] font-bold tracking-[-0.02em] text-zinc-950 dark:text-[#F1F5F2]">
                Fynvoro
              </span>
              <span className="hidden h-3.5 w-px bg-stone-200 sm:inline-block dark:bg-[#303A34]" />
              <span className="hidden truncate text-xs text-zinc-500 sm:inline dark:text-[#A0AAA4]">
                Invoicing, made effortless.
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onLoadSample}
            title="Load Sample Invoice"
            aria-label="Load Sample Invoice"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-stone-200 bg-white px-2.5 text-xs font-medium text-zinc-700 shadow-2xs transition-all hover:border-emerald-200 hover:bg-emerald-50/50 hover:text-emerald-800 sm:px-3 dark:border-[#303A34] dark:bg-[#202724] dark:text-[#F1F5F2] dark:hover:border-emerald-500/45 dark:hover:bg-emerald-500/15 dark:hover:text-emerald-300"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden md:inline">Load Sample Invoice</span>
            <span className="hidden sm:inline md:hidden">Load Sample</span>
            <span className="sm:hidden">Sample</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            title="Reset all fields"
            aria-label="Reset all fields"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-stone-200 bg-white px-2.5 text-xs font-medium text-zinc-600 shadow-2xs transition-all hover:border-stone-300 hover:bg-stone-50 hover:text-zinc-950 sm:px-3 dark:border-[#303A34] dark:bg-[#202724] dark:text-[#A0AAA4] dark:hover:border-[#3F4D45] dark:hover:bg-[#262F2B] dark:hover:text-[#F1F5F2]"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden md:inline">Reset</span>
          </button>

          <ThemeToggle theme={theme} onToggle={onToggleTheme} />

          <div className="hidden h-5 w-px bg-stone-200 sm:block dark:bg-[#303A34]" />

          <div className="hidden sm:block">
            <ExportActions
              exportState={exportState}
              onDownloadPdf={onDownloadPdf}
              onDownloadPng={onDownloadPng}
              onPrint={onPrint}
            />
          </div>

          <div className="sm:hidden">
            <ExportActions
              exportState={exportState}
              onDownloadPdf={onDownloadPdf}
              onDownloadPng={onDownloadPng}
              onPrint={onPrint}
              compact
            />
          </div>
        </div>
      </div>
    </header>
  );
}
