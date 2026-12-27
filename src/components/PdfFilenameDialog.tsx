import { useEffect, useRef, useState } from 'react';
import { Download, FileText, Loader2, X } from 'lucide-react';
import {
  getSuggestedPdfFilename,
  hasInvalidFilenameChars,
  validatePdfFilename,
} from '../utils/filename';
import { getInputClasses } from './ui/inputStyles';

interface PdfFilenameDialogProps {
  isOpen: boolean;
  invoiceNumber: string;
  isExporting: boolean;
  onConfirm: (filename: string) => void;
  onCancel: () => void;
}

export function PdfFilenameDialog({
  isOpen,
  invoiceNumber,
  isExporting,
  onConfirm,
  onCancel,
}: PdfFilenameDialogProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    setValue(getSuggestedPdfFilename(invoiceNumber));
    setSubmitted(false);

    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [isOpen, invoiceNumber]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isExporting) {
        onCancel();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isExporting, onCancel]);

  if (!isOpen) return null;

  const validation = validatePdfFilename(value);
  const showError = submitted && !validation.isValid;
  const containsInvalidChars = hasInvalidFilenameChars(value);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (!validation.isValid || !validation.filename || isExporting) return;
    onConfirm(validation.filename);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/55 p-4 backdrop-blur-[2px] dark:bg-black/70"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isExporting) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdf-filename-dialog-title"
        className="w-full max-w-md overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-[#303A34] dark:bg-[#181D1B]"
      >
        <form onSubmit={handleSubmit} noValidate>
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-stone-200/90 px-5 py-4 dark:border-[#303A34]">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-stone-200/80 bg-stone-50 text-emerald-600 dark:border-[#303A34] dark:bg-[#202724] dark:text-emerald-400">
                <FileText className="h-4 w-4" />
              </div>
              <div>
                <h2
                  id="pdf-filename-dialog-title"
                  className="text-sm font-semibold tracking-[-0.01em] text-zinc-950 dark:text-[#F1F5F2]"
                >
                  Save Invoice as PDF
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-[#A0AAA4]">
                  Choose a filename for your exported A4 document.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onCancel}
              disabled={isExporting}
              aria-label="Close filename dialog"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-stone-100 hover:text-zinc-800 disabled:opacity-50 dark:text-[#A0AAA4] dark:hover:bg-[#202724] dark:hover:text-[#F1F5F2]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body */}
          <div className="space-y-3 p-5">
            <div>
              <label
                htmlFor="pdf-filename-input"
                className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-[#F1F5F2]"
              >
                PDF filename
              </label>
              <input
                ref={inputRef}
                id="pdf-filename-input"
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                disabled={isExporting}
                placeholder="Enter your preferred filename"
                autoComplete="off"
                className={getInputClasses(showError)}
              />

              {showError && validation.error ? (
                <p
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  {validation.error}
                </p>
              ) : validation.filename ? (
                <p className="mt-2 flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-[#A0AAA4]">
                  <span>Will be saved as</span>
                  <span className="truncate rounded-md border border-stone-200 bg-stone-50 px-1.5 py-0.5 font-mono text-[11px] text-zinc-800 dark:border-[#303A34] dark:bg-[#202724] dark:text-[#F1F5F2]">
                    {validation.filename}
                  </span>
                </p>
              ) : null}

              {containsInvalidChars && validation.isValid && (
                <p className="mt-1.5 text-[11px] text-amber-700 dark:text-amber-400">
                  Unsupported filesystem characters will be removed automatically.
                </p>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 border-t border-stone-200/90 bg-stone-50/70 px-5 py-3.5 dark:border-[#303A34] dark:bg-[#141917]">
            <button
              type="button"
              onClick={onCancel}
              disabled={isExporting}
              className="inline-flex h-9 items-center rounded-xl border border-stone-200 bg-white px-3.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#303A34] dark:bg-[#202724] dark:text-[#F1F5F2] dark:hover:bg-[#262F2B]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isExporting}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white shadow-xs transition-all hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:hover:bg-emerald-500"
            >
              {isExporting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span>{isExporting ? 'Exporting…' : 'Download PDF'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
