import { Landmark } from 'lucide-react';
import type { InvoiceAdditional } from '../types/invoice';
import { Field } from './ui/Field';
import { getInputClasses } from './ui/inputStyles';
import { SectionCard } from './ui/SectionCard';

interface AdditionalDetailsProps {
  additional: InvoiceAdditional;
  onChange: (updated: InvoiceAdditional) => void;
}

export function AdditionalDetails({ additional, onChange }: AdditionalDetailsProps) {
  const updateField = <K extends keyof InvoiceAdditional>(
    key: K,
    value: InvoiceAdditional[K],
  ) => {
    onChange({ ...additional, [key]: value });
  };

  return (
    <SectionCard
      id="section-additional"
      title="Payment & Terms"
      description="Bank details, payment instructions, notes, and legal terms"
      icon={<Landmark className="h-4 w-4" />}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Payment Instructions" htmlFor="payment-instructions">
            <textarea
              id="payment-instructions"
              rows={4}
              value={additional.paymentInstructions}
              onChange={(e) => updateField('paymentInstructions', e.target.value)}
              placeholder="Include the invoice number in your wire/ACH payment reference."
              className={`${getInputClasses()} resize-none leading-relaxed`}
            />
          </Field>

          <Field label="Bank Details" htmlFor="bank-details">
            <textarea
              id="bank-details"
              rows={4}
              value={additional.bankDetails}
              onChange={(e) => updateField('bankDetails', e.target.value)}
              placeholder={'Bank Name\nAccount Holder\nIBAN / Routing & Account Number\nSWIFT / BIC'}
              className={`${getInputClasses()} resize-none leading-relaxed`}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Invoice Notes" htmlFor="invoice-notes">
            <textarea
              id="invoice-notes"
              rows={3}
              value={additional.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="Thank you for your business!"
              className={`${getInputClasses()} resize-none leading-relaxed`}
            />
          </Field>

          <Field label="Terms & Conditions" htmlFor="invoice-terms">
            <textarea
              id="invoice-terms"
              rows={3}
              value={additional.terms}
              onChange={(e) => updateField('terms', e.target.value)}
              placeholder="Payment is due within 30 days of the invoice date."
              className={`${getInputClasses()} resize-none leading-relaxed`}
            />
          </Field>
        </div>
      </div>
    </SectionCard>
  );
}
