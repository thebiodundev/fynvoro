import { useEffect, useRef, useState } from 'react';
import { Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import type { InvoiceData, InvoiceTotals } from '../types/invoice';
import { A4_HEIGHT_PX, A4_WIDTH_PX, type InvoicePage } from '../utils/pagination';
import { InvoiceSheet } from './InvoiceSheet';

interface InvoicePreviewProps {
  invoice: InvoiceData;
  totals: InvoiceTotals;
  pages: InvoicePage[];
}

export function InvoicePreview({ invoice, totals, pages }: InvoicePreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(640);
  const [zoomOffset, setZoomOffset] = useState(0); // 0 = auto fit

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      // Leave horizontal breathing room inside preview pane
      setContainerWidth(Math.max(260, el.clientWidth - 24));
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const fitScale = Math.min(1, containerWidth / A4_WIDTH_PX);
  const effectiveScale = Math.max(0.32, Math.min(1.15, fitScale + zoomOffset));
  const scaledWidth = Math.round(A4_WIDTH_PX * effectiveScale);
  const scaledHeight = Math.round(A4_HEIGHT_PX * effectiveScale);
  const zoomPercent = Math.round(effectiveScale * 100);

  return (
    <div className="flex flex-col">
      {/* Subtle Preview Toolbar */}
      <div className="mb-3 flex items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-[#F1F5F2]">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Live A4 Preview
          </span>
          <span className="inline-flex items-center rounded-full border border-stone-200 bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-500 tabular-nums dark:border-[#303A34] dark:bg-[#181D1B] dark:text-[#A0AAA4]">
            {pages.length} {pages.length === 1 ? 'page' : 'pages'}
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-stone-200/90 bg-white p-1 shadow-2xs dark:border-[#303A34] dark:bg-[#181D1B]">
          <button
            type="button"
            onClick={() => setZoomOffset((prev) => Math.max(-0.3, prev - 0.1))}
            title="Zoom out"
            aria-label="Zoom out preview"
            className="rounded-lg p-1 text-zinc-500 transition-colors hover:bg-stone-100 hover:text-zinc-900 dark:text-[#A0AAA4] dark:hover:bg-[#202724] dark:hover:text-[#F1F5F2]"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoomOffset(0)}
            title="Fit to width"
            className="min-w-[46px] rounded-lg px-1.5 py-0.5 text-[11px] font-medium text-zinc-600 tabular-nums transition-colors hover:bg-stone-100 hover:text-zinc-900 dark:text-[#A0AAA4] dark:hover:bg-[#202724] dark:hover:text-[#F1F5F2]"
          >
            {zoomPercent}%
          </button>
          <button
            type="button"
            onClick={() => setZoomOffset((prev) => Math.min(0.4, prev + 0.1))}
            title="Zoom in"
            aria-label="Zoom in preview"
            className="rounded-lg p-1 text-zinc-500 transition-colors hover:bg-stone-100 hover:text-zinc-900 dark:text-[#A0AAA4] dark:hover:bg-[#202724] dark:hover:text-[#F1F5F2]"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          {zoomOffset !== 0 && (
            <button
              type="button"
              onClick={() => setZoomOffset(0)}
              title="Reset zoom to fit"
              aria-label="Fit preview to width"
              className="rounded-lg p-1 text-emerald-600 transition-colors hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-500/15"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Preview Paper Stage — A4 sheet itself stays pure white */}
      <div
        ref={containerRef}
        className="flex flex-col items-center gap-6 overflow-x-auto rounded-2xl border border-stone-200/80 bg-stone-100/70 px-3 py-6 transition-colors duration-200 sm:px-5 sm:py-8 dark:border-[#303A34] dark:bg-[#181D1B]"
      >
        {pages.map((page) => (
          <div
            key={page.pageNumber}
            style={{
              width: `${scaledWidth}px`,
              height: `${scaledHeight}px`,
            }}
            className="relative shrink-0"
          >
            <div
              style={{
                width: `${A4_WIDTH_PX}px`,
                height: `${A4_HEIGHT_PX}px`,
                transform: `scale(${effectiveScale})`,
                transformOrigin: 'top left',
              }}
              className="overflow-hidden rounded-[6px] ring-1 ring-zinc-950/[0.08] shadow-[0_12px_36px_-12px_rgba(24,24,27,0.14),0_2px_6px_rgba(24,24,27,0.05)] dark:ring-white/10 dark:shadow-[0_18px_48px_-12px_rgba(0,0,0,0.65),0_2px_8px_rgba(0,0,0,0.4)]"
            >
              <InvoiceSheet invoice={invoice} totals={totals} page={page} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
