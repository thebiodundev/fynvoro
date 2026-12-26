import type {
  CurrencyCode,
  DiscountType,
  InvoiceLineItem,
  InvoiceTotals,
} from '../types/invoice';
import { getCurrencyConfig } from './currency';

export function roundCurrency(value: number, decimals = 2): number {
  if (!Number.isFinite(value)) return 0;
  const factor = Math.pow(10, decimals);
  const rounded = Math.round((value + Number.EPSILON) * factor) / factor;
  return Math.abs(rounded) < 1e-9 ? 0 : rounded;
}

export function sanitizeNonNegative(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return value;
}

export function clampPercentage(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

export function calculateLineTotal(
  quantity: number,
  unitPrice: number,
  currencyCode: CurrencyCode = 'USD',
): number {
  const { decimals } = getCurrencyConfig(currencyCode);
  const safeQty = sanitizeNonNegative(quantity);
  const safePrice = sanitizeNonNegative(unitPrice);
  return roundCurrency(safeQty * safePrice, decimals);
}

export function calculateInvoiceTotals(
  items: InvoiceLineItem[],
  taxRate: number,
  discountType: DiscountType,
  discountValue: number,
  currencyCode: CurrencyCode = 'USD',
): InvoiceTotals {
  const { decimals } = getCurrencyConfig(currencyCode);

  let subtotal = 0;
  let validItemCount = 0;

  for (const item of items) {
    const lineTotal = calculateLineTotal(item.quantity, item.unitPrice, currencyCode);
    subtotal = roundCurrency(subtotal + lineTotal, decimals);
    if (item.description.trim().length > 0 || lineTotal > 0) {
      validItemCount += 1;
    }
  }

  let discountAmount = 0;
  if (discountType === 'percentage') {
    const pct = clampPercentage(discountValue);
    discountAmount = roundCurrency(subtotal * (pct / 100), decimals);
  } else {
    const fixed = sanitizeNonNegative(discountValue);
    discountAmount = roundCurrency(Math.min(subtotal, fixed), decimals);
  }

  const taxableAmount = roundCurrency(Math.max(0, subtotal - discountAmount), decimals);
  const safeTaxRate = clampPercentage(taxRate);
  const taxAmount = roundCurrency(taxableAmount * (safeTaxRate / 100), decimals);
  const total = roundCurrency(taxableAmount + taxAmount, decimals);

  return {
    subtotal,
    discountAmount,
    taxableAmount,
    taxAmount,
    total,
    validItemCount,
  };
}

export function generateInvoiceNumber(date: Date = new Date()): string {
  const year = date.getFullYear();
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `INV-${year}-${randomDigits}`;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToIsoDate(isoDate: string, days: number): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((p) => Number.isNaN(p))) return '';
  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  date.setUTCDate(date.getUTCDate() + days);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '—';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((p) => Number.isNaN(p))) return isoDate;
  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function createItemId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
