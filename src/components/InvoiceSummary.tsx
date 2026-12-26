import { Calculator } from 'lucide-react';
import type { CurrencyCode, DiscountType, InvoiceTotals } from '../types/invoice';
import { formatCurrency, getCurrencyConfig } from '../utils/currency';
import { Field } from './ui/Field';
import { getInputClasses } from './ui/inputStyles';
import { SectionCard } from './ui/SectionCard';

interface InvoiceSummaryProps {
  taxRate: number;
  discountType: DiscountType;
  discountValue: number;
  currency: CurrencyCode;
  totals: InvoiceTotals;
  onTaxRateChange: (value: number) => void;
  onDiscountTypeChange: (type: DiscountType) => void;
  onDiscountValueChange: (value: number) => void;
}

export function InvoiceSummary({
  taxRate,
  discountType,
  discountValue,
  currency,
  totals,
  onTaxRateChange,
  onDiscountTypeChange,
  onDiscountValueChange,
}: InvoiceSummaryProps) {
  const currencyConfig = getCurrencyConfig(currency);

  const handleNumberInput = (raw: string, max: number | undefined, cb: (n: number) => void) => {
    if (raw === '') {
      cb(0);
      return;
    }
    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.max(0, max !== undefined ? Math.min(max, parsed) : parsed);
      cb(clamped);
    }
  };

  return (
    <SectionCard
      id="section-summary"
      title="Tax, Discount & Totals"
      description="Configure tax rate and discount — totals recalculate automatically"
      icon={<Calculator className="h-4 w-4" />}
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:items-start">
        {/* Controls */}
        <div className="space-y-4">
          <Field label="Tax Rate" htmlFor="invoice-tax-rate" hint="0–100%">
            <div className="relative flex items-center">
              <input
                id="invoice-tax-rate"
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={taxRate === 0 ? '' : taxRate}
                onChange={(e) => handleNumberInput(e.target.value, 100, onTaxRateChange)}
                placeholder="0"
                className={`${getInputClasses()} pr-9 text-right tabular-nums`}
              />
              <span className="pointer-events-none absolute right-3.5 text-xs font-medium text-zinc-400">
                %
              </span>
            </div>
          </Field>

          <Field label="Discount" htmlFor="invoice-discount">
            <div className="flex items-center gap-2">
              <div className="relative flex flex-1 items-center">
                {discountType === 'fixed' && (
                  <span className="pointer-events-none absolute left-3.5 text-xs font-medium text-zinc-400">
                    {currencyConfig.symbol}
                  </span>
                )}
                <input
                  id="invoice-discount"
                  type="number"
                  min="0"
                  max={discountType === 'percentage' ? 100 : undefined}
                  step="any"
                  value={discountValue === 0 ? '' : discountValue}
                  onChange={(e) =>
                    handleNumberInput(
                      e.target.value,
                      discountType === 'percentage' ? 100 : undefined,
                      onDiscountValueChange,
                    )
                  }
                  placeholder="0"
                  className={`${getInputClasses()} text-right tabular-nums ${
                    discountType === 'fixed'
                      ? currencyConfig.symbol.length >= 3
                        ? 'pl-12'
                        : currencyConfig.symbol.length === 2
                          ? 'pl-10'
                          : 'pl-9'
                      : 'pr-9'
                  }`}
                />
                {discountType === 'percentage' && (
                  <span className="pointer-events-none absolute right-3.5 text-xs font-medium text-zinc-400">
                    %
                  </span>
                )}
              </div>

              <div
                role="group"
                aria-label="Discount type"
                className="inline-flex shrink-0 rounded-xl border border-stone-200 bg-stone-50 p-1"
              >
                <button
                  type="button"
                  onClick={() => onDiscountTypeChange('percentage')}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                    discountType === 'percentage'
                      ? 'bg-white text-zinc-900 shadow-2xs'
                      : 'text-zinc-500 hover:text-zinc-800'
                  }`}
                >
                  %
                </button>
                <button
                  type="button"
                  onClick={() => onDiscountTypeChange('fixed')}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                    discountType === 'fixed'
                      ? 'bg-white text-zinc-900 shadow-2xs'
                      : 'text-zinc-500 hover:text-zinc-800'
                  }`}
                >
                  {currencyConfig.symbol}
                </button>
              </div>
            </div>
          </Field>
        </div>

        {/* Live totals readout */}
        <div className="rounded-xl border border-stone-200/90 bg-stone-50/80 p-4">
          <dl className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between text-zinc-600">
              <dt>Subtotal</dt>
              <dd className="font-medium text-zinc-900 tabular-nums">
                {formatCurrency(totals.subtotal, currency)}
              </dd>
            </div>

            {totals.discountAmount > 0 && (
              <div className="flex items-center justify-between text-zinc-600">
                <dt>
                  Discount
                  {discountType === 'percentage' ? ` (${discountValue}%)` : ''}
                </dt>
                <dd className="font-medium text-emerald-700 tabular-nums">
                  −{formatCurrency(totals.discountAmount, currency)}
                </dd>
              </div>
            )}

            <div className="flex items-center justify-between text-zinc-600">
              <dt>Tax{taxRate > 0 ? ` (${taxRate}%)` : ''}</dt>
              <dd className="font-medium text-zinc-900 tabular-nums">
                {formatCurrency(totals.taxAmount, currency)}
              </dd>
            </div>

            <div className="border-t border-stone-200 pt-3">
              <div className="flex items-baseline justify-between">
                <dt className="text-xs font-semibold tracking-wider text-zinc-500 uppercase">
                  Amount Due
                </dt>
                <dd className="text-xl font-bold tracking-tight text-zinc-950 tabular-nums">
                  {formatCurrency(totals.total, currency)}
                </dd>
              </div>
            </div>
          </dl>
        </div>
      </div>
    </SectionCard>
  );
}
