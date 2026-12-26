import { FileSpreadsheet, RefreshCw } from 'lucide-react';
import type { CurrencyCode, InvoiceMeta } from '../types/invoice';
import { addDaysToIsoDate, generateInvoiceNumber } from '../utils/calculations';
import { CURRENCIES } from '../utils/currency';
import { Field } from './ui/Field';
import { getInputClasses } from './ui/inputStyles';
import { SectionCard } from './ui/SectionCard';

interface InvoiceInformationProps {
  meta: InvoiceMeta;
  onChange: (updated: InvoiceMeta) => void;
  fieldErrors: Record<string, string>;
  showErrors: boolean;
}

const PAYMENT_TERMS = [
  { label: 'Due on receipt', days: 0 },
  { label: 'Net 15', days: 15 },
  { label: 'Net 30', days: 30 },
  { label: 'Net 60', days: 60 },
];

export function InvoiceInformation({
  meta,
  onChange,
  fieldErrors,
  showErrors,
}: InvoiceInformationProps) {
  const updateField = <K extends keyof InvoiceMeta>(key: K, value: InvoiceMeta[K]) => {
    onChange({ ...meta, [key]: value });
  };

  const applyPaymentTerm = (days: number) => {
    if (!meta.issueDate) return;
    updateField('dueDate', addDaysToIsoDate(meta.issueDate, days));
  };

  const isDueBeforeIssue =
    Boolean(meta.issueDate) && Boolean(meta.dueDate) && meta.dueDate < meta.issueDate;

  return (
    <SectionCard
      id="section-meta"
      title="Invoice Details"
      description="Reference number, billing dates, and currency"
      icon={<FileSpreadsheet className="h-4 w-4" />}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label="Invoice Number"
            htmlFor="invoice-number"
            required
            error={showErrors ? fieldErrors['meta.invoiceNumber'] : undefined}
          >
            <div className="relative flex items-center">
              <input
                id="invoice-number"
                type="text"
                value={meta.invoiceNumber}
                onChange={(e) => updateField('invoiceNumber', e.target.value)}
                placeholder="INV-2026-1001"
                className={`${getInputClasses(
                  showErrors && Boolean(fieldErrors['meta.invoiceNumber']),
                )} pr-10 font-medium tabular-nums`}
              />
              <button
                type="button"
                onClick={() => updateField('invoiceNumber', generateInvoiceNumber())}
                title="Generate new invoice number"
                aria-label="Generate new invoice number"
                className="absolute right-2 rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-stone-100 hover:text-zinc-700"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>
          </Field>

          <Field label="Currency" htmlFor="invoice-currency">
            <select
              id="invoice-currency"
              value={meta.currency}
              onChange={(e) => updateField('currency', e.target.value as CurrencyCode)}
              className={`${getInputClasses()} cursor-pointer`}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol}) — {c.name}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label="Invoice Date"
            htmlFor="invoice-date"
            required
            error={showErrors ? fieldErrors['meta.issueDate'] : undefined}
          >
            <input
              id="invoice-date"
              type="date"
              value={meta.issueDate}
              onChange={(e) => updateField('issueDate', e.target.value)}
              className={`${getInputClasses(
                showErrors && Boolean(fieldErrors['meta.issueDate']),
              )} tabular-nums`}
            />
          </Field>

          <Field
            label="Due Date"
            htmlFor="due-date"
            error={
              isDueBeforeIssue
                ? 'Due date is earlier than the invoice date.'
                : undefined
            }
          >
            <input
              id="due-date"
              type="date"
              value={meta.dueDate}
              onChange={(e) => updateField('dueDate', e.target.value)}
              className={`${getInputClasses(isDueBeforeIssue)} tabular-nums`}
            />
          </Field>
        </div>

        {/* Quick payment terms */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="mr-1 text-[11px] font-medium text-zinc-400">Quick terms:</span>
          {PAYMENT_TERMS.map((term) => {
            const targetDate = meta.issueDate
              ? addDaysToIsoDate(meta.issueDate, term.days)
              : '';
            const isActive = Boolean(targetDate) && meta.dueDate === targetDate;
            return (
              <button
                key={term.label}
                type="button"
                onClick={() => applyPaymentTerm(term.days)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-all ${
                  isActive
                    ? 'border-emerald-600/30 bg-emerald-50 text-emerald-700'
                    : 'border-stone-200 bg-stone-50/70 text-zinc-600 hover:border-stone-300 hover:bg-stone-100/80 hover:text-zinc-900'
                }`}
              >
                {term.label}
              </button>
            );
          })}
        </div>
      </div>
    </SectionCard>
  );
}
