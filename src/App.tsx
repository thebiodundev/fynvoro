import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  FileEdit,
  ImageDown,
  Loader2,
  Printer,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { ExportState } from './components/ExportActions';
import { InvoiceEditor } from './components/InvoiceEditor';
import { InvoicePreview } from './components/InvoicePreview';
import { InvoiceSheet } from './components/InvoiceSheet';
import { Navbar } from './components/Navbar';
import { PdfFilenameDialog } from './components/PdfFilenameDialog';
import { useTheme } from './hooks/useTheme';
import type { InvoiceData } from './types/invoice';
import { calculateInvoiceTotals } from './utils/calculations';
import { formatCurrency } from './utils/currency';
import { paginateInvoice } from './utils/pagination';
import { createEmptyInvoice, createSampleInvoice } from './utils/sampleData';
import { validateInvoice } from './utils/validation';

type MobileTab = 'editor' | 'preview';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'error';
}

export function App() {
  const { theme, toggleTheme } = useTheme();
  const [invoice, setInvoice] = useState<InvoiceData>(() => createEmptyInvoice());
  const [mobileTab, setMobileTab] = useState<MobileTab>('editor');
  const [showValidation, setShowValidation] = useState(false);
  const [exportState, setExportState] = useState<ExportState>('idle');
  const [isPdfDialogOpen, setIsPdfDialogOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const captureStageRef = useRef<HTMLDivElement>(null);

  const showToast = useCallback((text: string, tone: 'success' | 'error' = 'success') => {
    const id = Date.now();
    setToast({ id, text, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((current) => (current?.id === toast.id ? null : current));
    }, 3400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const totals = useMemo(
    () =>
      calculateInvoiceTotals(
        invoice.items,
        invoice.taxRate,
        invoice.discountType,
        invoice.discountValue,
        invoice.meta.currency,
      ),
    [
      invoice.items,
      invoice.taxRate,
      invoice.discountType,
      invoice.discountValue,
      invoice.meta.currency,
    ],
  );

  const validation = useMemo(() => validateInvoice(invoice), [invoice]);

  const pages = useMemo(() => paginateInvoice(invoice), [invoice]);

  const getExportPageElements = (): HTMLElement[] => {
    if (!captureStageRef.current) return [];
    return Array.from(
      captureStageRef.current.querySelectorAll<HTMLElement>('.invoice-print-page'),
    );
  };

  const ensureValidBeforeExport = (): boolean => {
    if (validation.isValid) {
      setShowValidation(false);
      return true;
    }

    setShowValidation(true);
    setMobileTab('editor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Please complete the highlighted required fields first.', 'error');
    return false;
  };

  const handleRequestDownloadPdf = () => {
    if (!ensureValidBeforeExport()) return;
    setIsPdfDialogOpen(true);
  };

  const handleConfirmDownloadPdf = async (customFilename: string) => {
    if (!ensureValidBeforeExport()) {
      setIsPdfDialogOpen(false);
      return;
    }

    setExportState('pdf');
    try {
      const { exportInvoiceToPdf } = await import('./utils/exportInvoice');
      const pageEls = getExportPageElements();
      const filename = await exportInvoiceToPdf(
        pageEls,
        invoice.meta.invoiceNumber,
        customFilename,
      );
      setIsPdfDialogOpen(false);
      showToast(`Downloaded ${filename}`, 'success');
    } catch (error) {
      console.error('PDF export failed:', error);
      showToast('Failed to generate PDF. Please try again.', 'error');
    } finally {
      setExportState('idle');
    }
  };

  const handleDownloadPng = async () => {
    if (!ensureValidBeforeExport()) return;

    setExportState('png');
    try {
      const { exportInvoiceToPng } = await import('./utils/exportInvoice');
      const pageEls = getExportPageElements();
      const filename = await exportInvoiceToPng(pageEls, invoice.meta.invoiceNumber);
      showToast(`Downloaded ${filename}`, 'success');
    } catch (error) {
      console.error('PNG export failed:', error);
      showToast('Failed to generate PNG. Please try again.', 'error');
    } finally {
      setExportState('idle');
    }
  };

  const handlePrint = () => {
    if (!ensureValidBeforeExport()) return;
    window.print();
  };

  const handleLoadSample = () => {
    setInvoice(createSampleInvoice());
    setShowValidation(false);
    showToast('Sample invoice loaded.');
  };

  const handleReset = () => {
    setInvoice(createEmptyInvoice());
    setShowValidation(false);
    showToast('Invoice cleared to a fresh draft.');
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-zinc-900 transition-colors duration-200 dark:bg-[#101312] dark:text-[#F1F5F2]">
      {/* Top Navigation */}
      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        exportState={exportState}
        onLoadSample={handleLoadSample}
        onReset={handleReset}
        onDownloadPdf={handleRequestDownloadPdf}
        onDownloadPng={handleDownloadPng}
        onPrint={handlePrint}
      />

      {/* Mobile View Switcher (< lg) */}
      <div className="no-print sticky top-16 z-20 border-b border-stone-200/80 bg-[#FAFAF9]/95 px-4 py-2.5 backdrop-blur-md transition-colors duration-200 lg:hidden dark:border-[#303A34] dark:bg-[#101312]/95">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Workspace view"
            className="grid flex-1 grid-cols-2 rounded-xl border border-stone-200 bg-stone-100/80 p-1 dark:border-[#303A34] dark:bg-[#181D1B]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === 'editor'}
              onClick={() => setMobileTab('editor')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-all ${
                mobileTab === 'editor'
                  ? 'bg-white text-zinc-950 shadow-xs dark:bg-[#202724] dark:text-[#F1F5F2]'
                  : 'text-zinc-500 hover:text-zinc-800 dark:text-[#A0AAA4] dark:hover:text-[#F1F5F2]'
              }`}
            >
              <FileEdit className="h-3.5 w-3.5" />
              Editor
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === 'preview'}
              onClick={() => setMobileTab('preview')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-all ${
                mobileTab === 'preview'
                  ? 'bg-white text-zinc-950 shadow-xs dark:bg-[#202724] dark:text-[#F1F5F2]'
                  : 'text-zinc-500 hover:text-zinc-800 dark:text-[#A0AAA4] dark:hover:text-[#F1F5F2]'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Preview
              <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 tabular-nums dark:bg-[#181D1B] dark:text-[#A0AAA4]">
                {pages.length}p
              </span>
            </button>
          </div>

          <div className="shrink-0 text-right">
            <p className="text-[10px] font-medium tracking-wider text-zinc-400 uppercase dark:text-[#A0AAA4]">
              Total
            </p>
            <p className="text-xs font-bold text-zinc-900 tabular-nums dark:text-[#F1F5F2]">
              {formatCurrency(totals.total, invoice.meta.currency)}
            </p>
          </div>
        </div>
      </div>

      {/* Main Two-Column Workspace */}
      <main className="no-print mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,600px)_minmax(0,1fr)]">
          {/* Left Column: Invoice Editor */}
          <div className={mobileTab === 'editor' ? 'block' : 'hidden lg:block'}>
            <div className="mb-5 flex items-center justify-between px-1">
              <div>
                <h1 className="text-lg font-semibold tracking-[-0.02em] text-zinc-950 dark:text-[#F1F5F2]">
                  Invoice Editor
                </h1>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-[#A0AAA4]">
                  Edit fields below — your A4 invoice updates instantly.
                </p>
              </div>
              <div className="hidden items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/70 px-2.5 py-1 text-[11px] font-medium text-emerald-800 sm:inline-flex dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Private · Browser only
              </div>
            </div>

            <InvoiceEditor
              invoice={invoice}
              totals={totals}
              validation={validation}
              showValidation={showValidation}
              onChange={setInvoice}
            />
          </div>

          {/* Right Column: Sticky Live A4 Preview */}
          <div
            className={`${
              mobileTab === 'preview' ? 'block' : 'hidden lg:block'
            } lg:sticky lg:top-[88px] lg:self-start`}
          >
            {/* Mobile quick secondary export actions */}
            <div className="mb-4 flex items-center justify-end gap-2 sm:hidden">
              <button
                type="button"
                onClick={handlePrint}
                disabled={exportState !== 'idle'}
                className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 text-xs font-medium text-zinc-700 shadow-2xs transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#303A34] dark:bg-[#181D1B] dark:text-[#F1F5F2] dark:hover:bg-[#202724]"
              >
                <Printer className="h-3.5 w-3.5" />
                Print
              </button>
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={exportState !== 'idle'}
                className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 text-xs font-medium text-zinc-700 shadow-2xs transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#303A34] dark:bg-[#181D1B] dark:text-[#F1F5F2] dark:hover:bg-[#202724]"
              >
                {exportState === 'png' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <ImageDown className="h-3.5 w-3.5" />
                )}
                PNG
              </button>
            </div>

            <div className="lg:max-h-[calc(100vh-112px)] lg:overflow-y-auto lg:pr-1">
              <InvoicePreview invoice={invoice} totals={totals} pages={pages} />
            </div>
          </div>
        </div>
      </main>

      {/* Dedicated 1:1 Native A4 Surface for Pixel-Perfect PDF, PNG & Print */}
      <div
        ref={captureStageRef}
        aria-hidden="true"
        className="invoice-capture-stage"
      >
        {pages.map((page) => (
          <InvoiceSheet
            key={`export-page-${page.pageNumber}`}
            invoice={invoice}
            totals={totals}
            page={page}
            className="invoice-print-page"
          />
        ))}
      </div>

      {/* Custom PDF Filename Dialog */}
      <PdfFilenameDialog
        isOpen={isPdfDialogOpen}
        invoiceNumber={invoice.meta.invoiceNumber}
        isExporting={exportState === 'pdf'}
        onConfirm={handleConfirmDownloadPdf}
        onCancel={() => setIsPdfDialogOpen(false)}
      />

      {/* Subtle Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed right-4 bottom-5 z-50 flex items-center gap-2.5 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg sm:right-6 dark:border-[#303A34] dark:bg-[#202724] dark:text-[#F1F5F2]"
        >
          {toast.tone === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          ) : (
            <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
          )}
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}

export default App;
