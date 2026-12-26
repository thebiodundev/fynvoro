import { describe, expect, it } from 'vitest';
import {
  addDaysToIsoDate,
  calculateInvoiceTotals,
  calculateLineTotal,
  formatDisplayDate,
  roundCurrency,
} from './calculations';
import { CURRENCIES, formatCurrency } from './currency';
import { paginateInvoice } from './pagination';
import { createEmptyInvoice, createSampleInvoice } from './sampleData';
import { validateInvoice } from './validation';

describe('Financial calculations', () => {
  it('avoids floating point precision issues', () => {
    expect(roundCurrency(0.1 + 0.2, 2)).toBe(0.3);
    expect(calculateLineTotal(3, 19.99, 'USD')).toBe(59.97);
    expect(calculateLineTotal(2.5, 133.33, 'USD')).toBe(333.33);
  });

  it('handles zero-decimal currencies like JPY accurately', () => {
    expect(calculateLineTotal(3, 1500, 'JPY')).toBe(4500);
    const totals = calculateInvoiceTotals(
      [{ id: '1', description: 'Consulting', quantity: 3, unitPrice: 1500 }],
      10,
      'percentage',
      5,
      'JPY',
    );
    expect(totals.subtotal).toBe(4500);
    expect(totals.discountAmount).toBe(225);
    expect(totals.taxableAmount).toBe(4275);
    expect(totals.taxAmount).toBe(428);
    expect(totals.total).toBe(4703);
    expect(formatCurrency(totals.total, 'JPY')).toContain('4,703');
  });

  it('calculates percentage discount and tax accurately on sample invoice', () => {
    const sample = createSampleInvoice();
    const totals = calculateInvoiceTotals(
      sample.items,
      sample.taxRate,
      sample.discountType,
      sample.discountValue,
      sample.meta.currency,
    );

    // 4800 + (32*175=5600) + (8*160=1280) + 950 = 12630
    expect(totals.subtotal).toBe(12630);
    // 5% discount = 631.50
    expect(totals.discountAmount).toBe(631.5);
    // Taxable = 11998.50
    expect(totals.taxableAmount).toBe(11998.5);
    // 8.5% tax = 1019.8725 -> 1019.87
    expect(totals.taxAmount).toBe(1019.87);
    // Total = 13018.37
    expect(totals.total).toBe(13018.37);
    expect(totals.validItemCount).toBe(4);
  });

  it('caps fixed discount at subtotal and guards negative values', () => {
    const totals = calculateInvoiceTotals(
      [{ id: '1', description: 'Item', quantity: 1, unitPrice: 100 }],
      10,
      'fixed',
      250,
      'USD',
    );
    expect(totals.discountAmount).toBe(100);
    expect(totals.taxableAmount).toBe(0);
    expect(totals.taxAmount).toBe(0);
    expect(totals.total).toBe(0);

    expect(calculateLineTotal(-5, 100, 'USD')).toBe(0);
    expect(calculateLineTotal(5, -100, 'USD')).toBe(0);
  });

  it('handles empty line items cleanly', () => {
    const totals = calculateInvoiceTotals([], 15, 'percentage', 10, 'EUR');
    expect(totals).toEqual({
      subtotal: 0,
      discountAmount: 0,
      taxableAmount: 0,
      taxAmount: 0,
      total: 0,
      validItemCount: 0,
    });
  });

  it('formats dates and adds payment term days accurately', () => {
    expect(addDaysToIsoDate('2026-12-26', 15)).toBe('2027-01-10');
    expect(formatDisplayDate('2026-12-26')).toBe('Dec 26, 2026');
  });
});

describe('Invoice validation', () => {
  it('initializes an empty default invoice with no sample data and zero totals', () => {
    const empty = createEmptyInvoice();
    expect(empty.business).toEqual({
      name: '',
      logoDataUrl: null,
      email: '',
      phone: '',
      address: '',
      website: '',
    });
    expect(empty.client).toEqual({
      name: '',
      email: '',
      phone: '',
      address: '',
    });
    expect(empty.items).toEqual([]);
    expect(empty.taxRate).toBe(0);
    expect(empty.discountValue).toBe(0);
    expect(empty.additional).toEqual({
      paymentInstructions: '',
      bankDetails: '',
      notes: '',
      terms: '',
    });

    const totals = calculateInvoiceTotals(
      empty.items,
      empty.taxRate,
      empty.discountType,
      empty.discountValue,
      empty.meta.currency,
    );
    expect(totals.subtotal).toBe(0);
    expect(totals.discountAmount).toBe(0);
    expect(totals.taxAmount).toBe(0);
    expect(totals.total).toBe(0);

    const pages = paginateInvoice(empty);
    expect(pages).toHaveLength(1);
    expect(pages[0].showEmptyItemsState).toBe(true);
    expect(pages[0].showSummary).toBe(true);
  });

  it('flags missing required fields on an empty invoice', () => {
    const empty = createEmptyInvoice();
    const result = validateInvoice(empty);
    expect(result.isValid).toBe(false);
    expect(result.fieldErrors['business.name']).toBeTruthy();
    expect(result.fieldErrors['client.name']).toBeTruthy();
    expect(result.fieldErrors['items']).toBeTruthy();
  });

  it('passes validation for the sample invoice', () => {
    const sample = createSampleInvoice();
    const result = validateInvoice(sample);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
});

describe('Multi-page A4 pagination', () => {
  it('keeps the standard sample invoice cleanly on a single page', () => {
    const sample = createSampleInvoice();
    const pages = paginateInvoice(sample);
    expect(pages.length).toBe(1);
    expect(pages[0].showSummary).toBe(true);
    expect(pages[0].showAdditional).toBe(true);
  });

  it('splits large line-item invoices cleanly across multiple A4 pages', () => {
    const invoice = createSampleInvoice();
    invoice.items = Array.from({ length: 24 }, (_, idx) => ({
      id: `item-${idx}`,
      description: `Sprint Deliverable #${idx + 1} — Full-stack feature design and implementation`,
      quantity: 2,
      unitPrice: 450,
    }));

    const pages = paginateInvoice(invoice);
    expect(pages.length).toBeGreaterThan(1);
    expect(pages[0].isFirstPage).toBe(true);
    expect(pages[0].pageNumber).toBe(1);
    expect(pages[pages.length - 1].pageNumber).toBe(pages.length);

    const totalItemsRendered = pages.reduce((sum, p) => sum + p.items.length, 0);
    expect(totalItemsRendered).toBe(24);
    expect(pages.filter((p) => p.showSummary)).toHaveLength(1);
    expect(pages.filter((p) => p.showAdditional)).toHaveLength(1);
  });
});

describe('Currency symbols and decimal formatting', () => {
  it('supports Nigerian Naira (NGN) with ₦ symbol and 2 decimal places', () => {
    const ngn = CURRENCIES.find((c) => c.code === 'NGN');
    expect(ngn).toBeDefined();
    expect(ngn?.symbol).toBe('₦');
    expect(ngn?.decimals).toBe(2);

    const formatted = formatCurrency(125000.5, 'NGN');
    expect(formatted).toBe('₦125,000.50');

    const totals = calculateInvoiceTotals(
      [{ id: 'ngn-1', description: 'Advisory', quantity: 2, unitPrice: 75000 }],
      7.5,
      'percentage',
      0,
      'NGN',
    );
    expect(totals.subtotal).toBe(150000);
    expect(totals.taxAmount).toBe(11250);
    expect(totals.total).toBe(161250);
    expect(formatCurrency(totals.total, 'NGN')).toBe('₦161,250.00');
  });

  it('formats every configured currency with its expected symbol and decimal precision', () => {
    const expectedSamples: Record<string, { symbol: string; hasDecimals: boolean }> = {
      USD: { symbol: '$', hasDecimals: true },
      EUR: { symbol: '€', hasDecimals: true },
      GBP: { symbol: '£', hasDecimals: true },
      NGN: { symbol: '₦', hasDecimals: true },
      CAD: { symbol: 'CA$', hasDecimals: true },
      AUD: { symbol: 'A$', hasDecimals: true },
      CHF: { symbol: 'CHF', hasDecimals: true },
      JPY: { symbol: '¥', hasDecimals: false },
      INR: { symbol: '₹', hasDecimals: true },
      SEK: { symbol: 'kr', hasDecimals: true },
      SGD: { symbol: 'S$', hasDecimals: true },
    };

    expect(CURRENCIES.map((c) => c.code)).toEqual(Object.keys(expectedSamples));

    for (const currency of CURRENCIES) {
      const formatted = formatCurrency(1234.56, currency.code);
      const spec = expectedSamples[currency.code];
      expect(formatted).toContain(spec.symbol);

      if (spec.hasDecimals) {
        expect(formatted).toMatch(/[.,]\d{2}(?:\s*kr)?$/);
      } else {
        // JPY rounds to integer with no decimal separator
        expect(formatted).toBe('¥1,235');
      }
    }
  });
});
