import { Download, ImageDown, Loader2, Printer } from 'lucide-react';

export type ExportState = 'idle' | 'pdf' | 'png';

interface ExportActionsProps {
  exportState: ExportState;
  onDownloadPdf: () => void;
  onDownloadPng: () => void;
  onPrint: () => void;
  compact?: boolean;
}

export function ExportActions({
  exportState,
  onDownloadPdf,
  onDownloadPng,
  onPrint,
  compact = false,
}: ExportActionsProps) {
  const isBusy = exportState !== 'idle';

  return (
    <div className="flex items-center gap-2">
      {!compact && (
        <>
          <button
            type="button"
            onClick={onPrint}
            disabled={isBusy}
            title="Print invoice"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 text-xs font-medium text-zinc-700 shadow-2xs transition-all hover:border-stone-300 hover:bg-stone-50 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#303A34] dark:bg-[#202724] dark:text-[#F1F5F2] dark:hover:border-[#3F4D45] dark:hover:bg-[#262F2B] dark:hover:text-white"
          >
            <Printer className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Print</span>
          </button>

          <button
            type="button"
            onClick={onDownloadPng}
            disabled={isBusy}
            title="Download PNG image"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 text-xs font-medium text-zinc-700 shadow-2xs transition-all hover:border-stone-300 hover:bg-stone-50 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#303A34] dark:bg-[#202724] dark:text-[#F1F5F2] dark:hover:border-[#3F4D45] dark:hover:bg-[#262F2B] dark:hover:text-white"
          >
            {exportState === 'png' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600 dark:text-emerald-400" />
            ) : (
              <ImageDown className="h-3.5 w-3.5" />
            )}
            <span className="hidden xl:inline">PNG</span>
          </button>
        </>
      )}

      <button
        type="button"
        onClick={onDownloadPdf}
        disabled={isBusy}
        className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-600 px-3 text-xs font-semibold text-white shadow-xs transition-all hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:gap-2 sm:px-3.5 dark:bg-emerald-600 dark:hover:bg-emerald-500"
      >
        {exportState === 'pdf' ? (
          <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
        ) : (
          <Download className="h-3.5 w-3.5 shrink-0" />
        )}
        <span>
          {exportState === 'pdf'
            ? 'Exporting…'
            : compact
              ? 'PDF'
              : 'Download PDF'}
        </span>
      </button>
    </div>
  );
}
