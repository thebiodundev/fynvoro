import { Layers, Plus, Trash2 } from 'lucide-react';
import type { CurrencyCode, InvoiceLineItem } from '../types/invoice';
import { calculateLineTotal } from '../utils/calculations';
import { formatCurrency, getCurrencyConfig } from '../utils/currency';
import { createEmptyLineItem } from '../utils/sampleData';
import { getInputClasses } from './ui/inputStyles';
import { SectionCard } from './ui/SectionCard';

interface InvoiceItemsProps {
  items: InvoiceLineItem[];
  currency: CurrencyCode;
  onChange: (updated: InvoiceLineItem[]) => void;
  fieldErrors: Record<string, string>;
  showErrors: boolean;
}

export function InvoiceItems({
  items,
  currency,
  onChange,
  fieldErrors,
  showErrors,
}: InvoiceItemsProps) {
  const currencyConfig = getCurrencyConfig(currency);

  const handleAddItem = () => {
    onChange([...items, createEmptyLineItem()]);
  };

  const handleRemoveItem = (id: string) => {
    onChange(items.filter((item) => item.id !== id));
  };

  const handleUpdateItem = <K extends keyof InvoiceLineItem>(
    id: string,
    key: K,
    value: InvoiceLineItem[K],
  ) => {
    onChange(
      items.map((item) => (item.id === id ? { ...item, [key]: value } : item)),
    );
  };

  const handleNumericChange = (
    id: string,
    key: 'quantity' | 'unitPrice',
    raw: string,
  ) => {
    if (raw === '') {
      handleUpdateItem(id, key, 0);
      return;
    }
    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) {
      handleUpdateItem(id, key, Math.max(0, parsed));
    }
  };

  return (
    <SectionCard
      id="section-items"
      title="Line Items"
      description="Services, deliverables, or products billed on this invoice"
      icon={<Layers className="h-4 w-4" />}
      action={
        <span className="inline-flex items-center rounded-full border border-stone-200 bg-stone-50 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 tabular-nums dark:border-[#303A34] dark:bg-[#202724] dark:text-[#A0AAA4]">
          {items.length} {items.length === 1 ? 'item' : 'items'}
        </span>
      }
    >
      {showErrors && fieldErrors['items'] && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-rose-200 bg-rose-50/70 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300"
        >
          {fieldErrors['items']}
        </div>
      )}

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 bg-stone-50/60 px-6 py-10 text-center dark:border-[#303A34] dark:bg-[#202724]/60">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-white text-zinc-400 dark:border-[#303A34] dark:bg-[#181D1B] dark:text-[#A0AAA4]">
            <Layers className="h-4 w-4" />
          </div>
          <p className="text-sm font-medium text-zinc-800 dark:text-[#F1F5F2]">
            No line items yet
          </p>
          <p className="mt-1 max-w-xs text-xs text-zinc-500 dark:text-[#A0AAA4]">
            Add your services, hours, or products to automatically calculate subtotals and tax.
          </p>
          <button
            type="button"
            onClick={handleAddItem}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-emerald-700 dark:hover:bg-emerald-500"
          >
            <Plus className="h-3.5 w-3.5" />
            Add First Item
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="space-y-3">
            {items.map((item, idx) => {
              const lineTotal = calculateLineTotal(
                item.quantity,
                item.unitPrice,
                currency,
              );
              const itemError = showErrors ? fieldErrors[`items.${item.id}`] : undefined;

              return (
                <div
                  key={item.id}
                  className={`rounded-xl border p-3.5 transition-colors ${
                    itemError
                      ? 'border-rose-300 bg-rose-50/30 dark:border-rose-500/50 dark:bg-rose-500/10'
                      : 'border-stone-200/90 bg-stone-50/45 hover:border-stone-300 dark:border-[#303A34] dark:bg-[#202724] dark:hover:border-[#3F4D45]'
                  }`}
                >
                  {/* Item header + remove */}
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <label
                      htmlFor={`item-desc-${item.id}`}
                      className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase dark:text-[#A0AAA4]"
                    >
                      Item #{idx + 1}
                    </label>
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      aria-label={`Remove item ${idx + 1}`}
                      title="Remove item"
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-zinc-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-[#A0AAA4] dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>

                  {/* Full-width spacious description */}
                  <textarea
                    id={`item-desc-${item.id}`}
                    rows={2}
                    value={item.description}
                    onChange={(e) =>
                      handleUpdateItem(item.id, 'description', e.target.value)
                    }
                    placeholder="Service title or deliverable description (use a second line for details)"
                    className={`${getInputClasses(Boolean(itemError))} resize-y py-2 leading-relaxed`}
                  />

                  {/* Qty, Unit Price, and Line Total strip */}
                  <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-[100px_148px_minmax(0,1fr)] sm:items-end">
                    <div>
                      <label
                        htmlFor={`item-qty-${item.id}`}
                        className="mb-1 block text-[11px] font-medium text-zinc-500 dark:text-[#A0AAA4]"
                      >
                        Quantity
                      </label>
                      <input
                        id={`item-qty-${item.id}`}
                        type="number"
                        min="0"
                        step="any"
                        value={item.quantity === 0 ? '' : item.quantity}
                        onChange={(e) =>
                          handleNumericChange(item.id, 'quantity', e.target.value)
                        }
                        placeholder="0"
                        className={`${getInputClasses(Boolean(itemError))} py-2 text-right tabular-nums`}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`item-price-${item.id}`}
                        className="mb-1 block text-[11px] font-medium text-zinc-500 dark:text-[#A0AAA4]"
                      >
                        Unit Price ({currencyConfig.symbol})
                      </label>
                      <div className="relative flex items-center">
                        <span className="pointer-events-none absolute left-3 text-xs font-medium text-zinc-400 dark:text-[#A0AAA4]">
                          {currencyConfig.symbol}
                        </span>
                        <input
                          id={`item-price-${item.id}`}
                          type="number"
                          min="0"
                          step={currencyConfig.decimals === 0 ? '1' : '0.01'}
                          value={item.unitPrice === 0 ? '' : item.unitPrice}
                          onChange={(e) =>
                            handleNumericChange(item.id, 'unitPrice', e.target.value)
                          }
                          placeholder={currencyConfig.decimals === 0 ? '0' : '0.00'}
                          className={`${getInputClasses(
                            Boolean(itemError),
                          )} py-2 text-right tabular-nums ${
                            currencyConfig.symbol.length >= 3
                              ? 'pl-12'
                              : currencyConfig.symbol.length === 2
                                ? 'pl-10'
                                : 'pl-8'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="col-span-2 flex items-center justify-between rounded-xl border border-stone-200/70 bg-white px-3.5 py-2 sm:col-span-1 sm:flex-col sm:items-end sm:justify-center sm:border-transparent sm:bg-transparent sm:px-1 sm:py-1.5 dark:border-[#303A34] dark:bg-[#181D1B] sm:dark:border-transparent sm:dark:bg-transparent">
                      <span className="text-[11px] font-medium text-zinc-400 dark:text-[#A0AAA4]">
                        Line Total
                      </span>
                      <span className="text-sm font-semibold text-zinc-900 tabular-nums dark:text-[#F1F5F2]">
                        {formatCurrency(lineTotal, currency)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleAddItem}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-700 transition-all hover:border-emerald-600/60 hover:bg-emerald-50/40 hover:text-emerald-700 dark:border-[#303A34] dark:bg-[#181D1B] dark:text-[#F1F5F2] dark:hover:border-emerald-500/60 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-300"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Line Item
          </button>
        </div>
      )}
    </SectionCard>
  );
}
