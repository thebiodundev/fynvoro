import { AlertCircle } from 'lucide-react';
import type { InvoiceData, InvoiceTotals, ValidationResult } from '../types/invoice';
import { AdditionalDetails } from './AdditionalDetails';
import { BusinessDetails } from './BusinessDetails';
import { ClientDetails } from './ClientDetails';
import { InvoiceInformation } from './InvoiceInformation';
import { InvoiceItems } from './InvoiceItems';
import { InvoiceSummary } from './InvoiceSummary';

interface InvoiceEditorProps {
  invoice: InvoiceData;
  totals: InvoiceTotals;
  validation: ValidationResult;
  showValidation: boolean;
  onChange: (updated: InvoiceData) => void;
}

export function InvoiceEditor({
  invoice,
  totals,
  validation,
  showValidation,
  onChange,
}: InvoiceEditorProps) {
  const scrollToSection = (section: string) => {
    const el = document.getElementById(`section-${section}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="space-y-5 pb-12">
      {showValidation && !validation.isValid && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50/90 p-4 shadow-2xs dark:border-rose-500/40 dark:bg-rose-500/10"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-rose-900 dark:text-rose-200">
                Complete required fields before exporting
              </p>
              <ul className="mt-1.5 space-y-1 text-xs text-rose-700 dark:text-rose-300">
                {validation.errors.map((err) => (
                  <li key={err.field}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(err.section)}
                      className="text-left underline decoration-rose-300 underline-offset-2 transition-colors hover:text-rose-900 dark:decoration-rose-500/50 dark:hover:text-rose-100"
                    >
                      {err.message}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <BusinessDetails
        business={invoice.business}
        onChange={(business) => onChange({ ...invoice, business })}
        fieldErrors={validation.fieldErrors}
        showErrors={showValidation}
      />

      <ClientDetails
        client={invoice.client}
        onChange={(client) => onChange({ ...invoice, client })}
        fieldErrors={validation.fieldErrors}
        showErrors={showValidation}
      />

      <InvoiceInformation
        meta={invoice.meta}
        onChange={(meta) => onChange({ ...invoice, meta })}
        fieldErrors={validation.fieldErrors}
        showErrors={showValidation}
      />

      <InvoiceItems
        items={invoice.items}
        currency={invoice.meta.currency}
        onChange={(items) => onChange({ ...invoice, items })}
        fieldErrors={validation.fieldErrors}
        showErrors={showValidation}
      />

      <InvoiceSummary
        taxRate={invoice.taxRate}
        discountType={invoice.discountType}
        discountValue={invoice.discountValue}
        currency={invoice.meta.currency}
        totals={totals}
        onTaxRateChange={(taxRate) => onChange({ ...invoice, taxRate })}
        onDiscountTypeChange={(discountType) =>
          onChange({ ...invoice, discountType })
        }
        onDiscountValueChange={(discountValue) =>
          onChange({ ...invoice, discountValue })
        }
      />

      <AdditionalDetails
        additional={invoice.additional}
        onChange={(additional) => onChange({ ...invoice, additional })}
      />
    </div>
  );
}
