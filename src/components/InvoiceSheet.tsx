import type { InvoiceData, InvoiceTotals } from '../types/invoice';
import { calculateLineTotal, formatDisplayDate } from '../utils/calculations';
import { formatCurrency, formatNumber } from '../utils/currency';
import { A4_HEIGHT_PX, A4_WIDTH_PX, type InvoicePage } from '../utils/pagination';

interface InvoiceSheetProps {
  invoice: InvoiceData;
  totals: InvoiceTotals;
  page: InvoicePage;
  className?: string;
}

function renderDescription(description: string) {
  const trimmed = description.trim();
  if (!trimmed) {
    return <span className="italic text-[#A1A1AA]">Untitled item</span>;
  }
  const [firstLine, ...restLines] = trimmed.split(/\r?\n/);
  return (
    <div>
      <p className="font-medium text-[#18181B]">{firstLine}</p>
      {restLines.length > 0 && (
        <p className="mt-0.5 whitespace-pre-line text-[11.5px] leading-[1.45] text-[#71717A]">
          {restLines.join('\n')}
        </p>
      )}
    </div>
  );
}

export function InvoiceSheet({
  invoice,
  totals,
  page,
  className = '',
}: InvoiceSheetProps) {
  const { business, client, meta, additional, taxRate, discountType, discountValue } =
    invoice;

  const hasPaymentRow = Boolean(
    additional.paymentInstructions.trim() || additional.bankDetails.trim(),
  );
  const hasNotesRow = Boolean(additional.notes.trim() || additional.terms.trim());

  const footerLeft = [business.name.trim(), business.website.trim(), business.email.trim()]
    .filter(Boolean)
    .join('  ·  ');

  return (
    <article
      style={{
        width: `${A4_WIDTH_PX}px`,
        height: `${A4_HEIGHT_PX}px`,
        backgroundColor: '#FFFFFF',
        color: '#18181B',
        colorScheme: 'light',
        fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}
      className={`invoice-sheet-paper relative flex flex-col overflow-hidden bg-white text-[#18181B] ${className}`}
    >
      {/* Top subtle emerald brand hairline */}
      <div
        style={{ backgroundColor: '#059669' }}
        className="h-[4px] w-full shrink-0"
      />

      {/* Inner A4 page margins */}
      <div className="flex flex-1 flex-col px-[48px] pt-[36px] pb-[32px]">
        {page.isFirstPage ? (
          <>
            {/* Top header: Business identity & Invoice metadata */}
            <header className="flex items-start justify-between gap-8 pb-5">
              <div className="max-w-[390px]">
                {business.logoDataUrl && (
                  <div className="mb-3">
                    <img
                      src={business.logoDataUrl}
                      alt={business.name || 'Business logo'}
                      className="h-10 max-w-[150px] object-contain object-left"
                    />
                  </div>
                )}

                <h1 className="text-[20px] font-bold tracking-[-0.025em] text-[#18181B]">
                  {business.name.trim() || (
                    <span className="font-medium text-[#A1A1AA]">Your Business Name</span>
                  )}
                </h1>

                {business.address.trim() && (
                  <p className="mt-1.5 whitespace-pre-line text-[11.5px] leading-[1.55] text-[#52525B]">
                    {business.address.trim()}
                  </p>
                )}

                {(business.email.trim() ||
                  business.phone.trim() ||
                  business.website.trim()) && (
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11.5px] text-[#71717A]">
                    {business.email.trim() && <span>{business.email.trim()}</span>}
                    {business.phone.trim() && <span>{business.phone.trim()}</span>}
                    {business.website.trim() && (
                      <span className="text-[#059669]">{business.website.trim()}</span>
                    )}
                  </div>
                )}
              </div>

              <div className="shrink-0 text-right">
                <p
                  style={{ color: '#059669' }}
                  className="text-[10.5px] font-semibold tracking-[0.18em] uppercase"
                >
                  Invoice
                </p>
                <p className="mt-1 text-[21px] font-bold tracking-[-0.02em] text-[#18181B] tabular-nums">
                  {meta.invoiceNumber.trim() || '—'}
                </p>

                <dl className="mt-3.5 space-y-1 text-[11.5px]">
                  <div className="flex items-center justify-end gap-3">
                    <dt className="text-[#71717A]">Issued</dt>
                    <dd className="min-w-[88px] font-medium text-[#18181B] tabular-nums">
                      {formatDisplayDate(meta.issueDate)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-end gap-3">
                    <dt className="text-[#71717A]">Due Date</dt>
                    <dd className="min-w-[88px] font-medium text-[#18181B] tabular-nums">
                      {formatDisplayDate(meta.dueDate)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-end gap-3">
                    <dt className="text-[#71717A]">Currency</dt>
                    <dd className="min-w-[88px] font-medium text-[#18181B]">
                      {meta.currency}
                    </dd>
                  </div>
                </dl>
              </div>
            </header>

            {/* Bill To & Amount Due highlight strip */}
            <section
              style={{ borderColor: '#E4E4E7' }}
              className="mb-5 flex items-start justify-between gap-6 border-y py-4"
            >
              <div className="max-w-[390px]">
                <p className="text-[10px] font-semibold tracking-[0.14em] text-[#71717A] uppercase">
                  Bill To
                </p>
                <p className="mt-1.5 text-[14.5px] font-semibold tracking-[-0.01em] text-[#18181B]">
                  {client.name.trim() || (
                    <span className="font-normal text-[#A1A1AA]">Customer Name</span>
                  )}
                </p>
                {client.address.trim() && (
                  <p className="mt-1 whitespace-pre-line text-[11.5px] leading-[1.55] text-[#52525B]">
                    {client.address.trim()}
                  </p>
                )}
                {(client.email.trim() || client.phone.trim()) && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11.5px] text-[#71717A]">
                    {client.email.trim() && <span>{client.email.trim()}</span>}
                    {client.phone.trim() && <span>{client.phone.trim()}</span>}
                  </div>
                )}
              </div>

              <div
                style={{
                  backgroundColor: '#FAFAF9',
                  borderColor: '#E7E5E4',
                }}
                className="shrink-0 rounded-xl border px-5 py-3.5 text-right"
              >
                <p className="text-[10px] font-semibold tracking-[0.14em] text-[#71717A] uppercase">
                  Amount Due
                </p>
                <p className="mt-1 text-[23px] font-bold tracking-[-0.025em] text-[#18181B] tabular-nums">
                  {formatCurrency(totals.total, meta.currency)}
                </p>
                {meta.dueDate && (
                  <p
                    style={{ color: '#059669' }}
                    className="mt-0.5 text-[11px] font-medium tabular-nums"
                  >
                    Due {formatDisplayDate(meta.dueDate)}
                  </p>
                )}
              </div>
            </section>
          </>
        ) : (
          /* Continuation page compact header */
          <header
            style={{ borderColor: '#E4E4E7' }}
            className="mb-6 flex items-center justify-between border-b pb-4"
          >
            <div className="flex items-center gap-2.5">
              {business.logoDataUrl && (
                <img
                  src={business.logoDataUrl}
                  alt={business.name || 'Business logo'}
                  className="h-6 max-w-[90px] object-contain"
                />
              )}
              <span className="text-[13px] font-semibold text-[#18181B]">
                {business.name.trim() || 'Invoice'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11.5px] text-[#71717A] tabular-nums">
              <span className="font-semibold text-[#18181B]">
                {meta.invoiceNumber.trim() || 'Invoice'}
              </span>
              <span>·</span>
              <span>Continued</span>
            </div>
          </header>
        )}

        {/* Line items table */}
        {page.showTableHeader && (
          <section>
            <table className="w-full border-collapse text-left">
              <thead>
                <tr
                  style={{
                    backgroundColor: '#FAFAF9',
                    borderColor: '#E4E4E7',
                  }}
                  className="border-y text-[10px] font-semibold tracking-[0.12em] text-[#71717A] uppercase"
                >
                  <th className="py-2.5 pl-3 pr-4 font-semibold">Description</th>
                  <th className="w-[74px] px-3 py-2.5 text-right font-semibold">Qty</th>
                  <th className="w-[122px] px-3 py-2.5 text-right font-semibold">
                    Unit Price
                  </th>
                  <th className="w-[126px] py-2.5 pl-3 pr-3 text-right font-semibold">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {page.showEmptyItemsState ? (
                  <tr>
                    <td
                      colSpan={4}
                      style={{ borderColor: '#F4F4F5' }}
                      className="border-b py-10 text-center text-[12px] text-[#A1A1AA]"
                    >
                      No line items added yet. Add items in the editor to populate this invoice.
                    </td>
                  </tr>
                ) : (
                  page.items.map(({ item }) => {
                    const lineTotal = calculateLineTotal(
                      item.quantity,
                      item.unitPrice,
                      meta.currency,
                    );
                    return (
                      <tr
                        key={item.id}
                        style={{ borderColor: '#F4F4F5' }}
                        className="border-b align-top text-[12px]"
                      >
                        <td className="py-2.5 pl-3 pr-4 leading-[1.42]">
                          {renderDescription(item.description)}
                        </td>
                        <td className="px-3 py-2.5 text-right text-[#3F3F46] tabular-nums">
                          {formatNumber(item.quantity, 4)}
                        </td>
                        <td className="px-3 py-2.5 text-right text-[#3F3F46] tabular-nums">
                          {formatCurrency(item.unitPrice, meta.currency)}
                        </td>
                        <td className="py-2.5 pl-3 pr-3 text-right font-semibold text-[#18181B] tabular-nums">
                          {formatCurrency(lineTotal, meta.currency)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </section>
        )}

        {/* Totals Summary */}
        {page.showSummary && (
          <section className="mt-5 flex justify-end">
            <div className="w-[290px]">
              <dl className="space-y-2 text-[12.5px]">
                <div className="flex items-center justify-between px-3 text-[#52525B]">
                  <dt>Subtotal</dt>
                  <dd className="font-medium text-[#18181B] tabular-nums">
                    {formatCurrency(totals.subtotal, meta.currency)}
                  </dd>
                </div>

                {totals.discountAmount > 0 && (
                  <div className="flex items-center justify-between px-3 text-[#52525B]">
                    <dt>
                      Discount
                      {discountType === 'percentage' ? ` (${discountValue}%)` : ''}
                    </dt>
                    <dd
                      style={{ color: '#059669' }}
                      className="font-medium tabular-nums"
                    >
                      −{formatCurrency(totals.discountAmount, meta.currency)}
                    </dd>
                  </div>
                )}

                {taxRate > 0 && (
                  <div className="flex items-center justify-between px-3 text-[#52525B]">
                    <dt>Tax ({taxRate}%)</dt>
                    <dd className="font-medium text-[#18181B] tabular-nums">
                      {formatCurrency(totals.taxAmount, meta.currency)}
                    </dd>
                  </div>
                )}

                <div
                  style={{
                    backgroundColor: '#FAFAF9',
                    borderColor: '#E4E4E7',
                  }}
                  className="mt-2.5 flex items-baseline justify-between rounded-lg border px-3.5 py-2.5"
                >
                  <dt className="text-[11px] font-semibold tracking-[0.1em] text-[#52525B] uppercase">
                    Total Due
                  </dt>
                  <dd className="text-[17px] font-bold tracking-[-0.02em] text-[#18181B] tabular-nums">
                    {formatCurrency(totals.total, meta.currency)}
                  </dd>
                </div>
              </dl>
            </div>
          </section>
        )}

        {/* Additional Details: Payment Instructions, Bank Details, Notes & Terms */}
        {page.showAdditional && (hasPaymentRow || hasNotesRow) && (
          <section
            style={{ borderColor: '#E4E4E7' }}
            className="mt-5 space-y-4 border-t pt-4"
          >
            {hasPaymentRow && (
              <div
                className={`grid gap-6 ${
                  additional.paymentInstructions.trim() && additional.bankDetails.trim()
                    ? 'grid-cols-2'
                    : 'grid-cols-1'
                }`}
              >
                {additional.paymentInstructions.trim() && (
                  <div>
                    <h3 className="text-[10px] font-semibold tracking-[0.14em] text-[#71717A] uppercase">
                      Payment Instructions
                    </h3>
                    <p className="mt-1.5 whitespace-pre-line text-[11.5px] leading-[1.55] text-[#3F3F46]">
                      {additional.paymentInstructions.trim()}
                    </p>
                  </div>
                )}

                {additional.bankDetails.trim() && (
                  <div
                    style={{
                      backgroundColor: '#FAFAF9',
                      borderColor: '#E7E5E4',
                    }}
                    className="rounded-lg border px-3.5 py-3"
                  >
                    <h3 className="text-[10px] font-semibold tracking-[0.14em] text-[#71717A] uppercase">
                      Bank Details
                    </h3>
                    <p className="mt-1.5 whitespace-pre-line text-[11.5px] leading-[1.55] text-[#27272A]">
                      {additional.bankDetails.trim()}
                    </p>
                  </div>
                )}
              </div>
            )}

            {hasNotesRow && (
              <div
                className={`grid gap-6 ${
                  additional.notes.trim() && additional.terms.trim()
                    ? 'grid-cols-2'
                    : 'grid-cols-1'
                }`}
              >
                {additional.notes.trim() && (
                  <div>
                    <h3 className="text-[10px] font-semibold tracking-[0.14em] text-[#71717A] uppercase">
                      Notes
                    </h3>
                    <p className="mt-1.5 whitespace-pre-line text-[11.5px] leading-[1.55] text-[#52525B]">
                      {additional.notes.trim()}
                    </p>
                  </div>
                )}

                {additional.terms.trim() && (
                  <div>
                    <h3 className="text-[10px] font-semibold tracking-[0.14em] text-[#71717A] uppercase">
                      Terms & Conditions
                    </h3>
                    <p className="mt-1.5 whitespace-pre-line text-[11.5px] leading-[1.55] text-[#52525B]">
                      {additional.terms.trim()}
                    </p>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* Footer pinned to bottom of each A4 page */}
        <footer
          style={{ borderColor: '#E4E4E7' }}
          className="mt-auto flex items-center justify-between border-t pt-3.5 text-[10.5px] text-[#71717A]"
        >
          <span className="truncate pr-4">
            {footerLeft || 'Fynvoro — Invoicing, made effortless.'}
          </span>
          <span className="shrink-0 font-medium tabular-nums">
            Page {page.pageNumber} of {page.totalPages}
          </span>
        </footer>
      </div>
    </article>
  );
}
