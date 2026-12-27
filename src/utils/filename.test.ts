import { describe, expect, it } from 'vitest';
import {
  getSuggestedPdfFilename,
  hasInvalidFilenameChars,
  sanitizePdfFilename,
  validatePdfFilename,
} from './filename';

describe('Custom PDF filename utilities', () => {
  it('suggests a clean default filename based on the invoice number', () => {
    expect(getSuggestedPdfFilename('INV-001')).toBe('Invoice-INV-001');
    expect(getSuggestedPdfFilename('INV-2026-1042')).toBe('Invoice-INV-2026-1042');
    expect(getSuggestedPdfFilename('   ')).toBe('Invoice');
  });

  it('automatically appends .pdf and preserves spaces, hyphens, and underscores', () => {
    expect(sanitizePdfFilename('Client Q4 Invoice - Acme_Corp')).toBe(
      'Client Q4 Invoice - Acme_Corp.pdf',
    );
    expect(sanitizePdfFilename('  Northstar   Retainer_2026  ')).toBe(
      'Northstar Retainer_2026.pdf',
    );
  });

  it('preserves an existing .pdf extension without duplicating it', () => {
    expect(sanitizePdfFilename('Invoice-INV-001.pdf')).toBe('Invoice-INV-001.pdf');
    expect(sanitizePdfFilename('Client Report.PDF')).toBe('Client Report.pdf');
    expect(sanitizePdfFilename('Invoice.pdf.pdf')).toBe('Invoice.pdf');
  });

  it('sanitizes invalid filesystem characters safely', () => {
    expect(hasInvalidFilenameChars('Invoice: 2026/Q4*')).toBe(true);
    expect(hasInvalidFilenameChars('Invoice-2026_Q4')).toBe(false);
    expect(sanitizePdfFilename('Invoice: 2026/Q4*?|"<>\\')).toBe('Invoice 2026Q4.pdf');
  });

  it('rejects empty or invalid-only filenames', () => {
    expect(validatePdfFilename('').isValid).toBe(false);
    expect(validatePdfFilename('    ').isValid).toBe(false);
    expect(validatePdfFilename('.pdf').isValid).toBe(false);
    expect(validatePdfFilename('///:*?"<>|').isValid).toBe(false);
  });
});
