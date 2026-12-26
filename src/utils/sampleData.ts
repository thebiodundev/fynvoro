import type { InvoiceData, InvoiceLineItem } from '../types/invoice';
import { addDaysToIsoDate, createItemId, generateInvoiceNumber, getTodayIsoDate } from './calculations';

export const SAMPLE_LOGO_DATA_URL =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128" fill="none">
      <rect width="128" height="128" rx="28" fill="#18181B"/>
      <path d="M34 88V40L64 68L94 40V88" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="64" cy="90" r="6" fill="#10B981"/>
    </svg>`,
  );

export function createEmptyLineItem(): InvoiceLineItem {
  return {
    id: createItemId(),
    description: '',
    quantity: 1,
    unitPrice: 0,
  };
}

export function createEmptyInvoice(): InvoiceData {
  const issueDate = getTodayIsoDate();
  return {
    business: {
      name: '',
      logoDataUrl: null,
      email: '',
      phone: '',
      address: '',
      website: '',
    },
    client: {
      name: '',
      email: '',
      phone: '',
      address: '',
    },
    meta: {
      invoiceNumber: generateInvoiceNumber(),
      issueDate,
      dueDate: addDaysToIsoDate(issueDate, 30),
      currency: 'USD',
    },
    items: [createEmptyLineItem()],
    taxRate: 0,
    discountType: 'percentage',
    discountValue: 0,
    additional: {
      paymentInstructions: '',
      bankDetails: '',
      notes: '',
      terms: '',
    },
  };
}

export function createSampleInvoice(): InvoiceData {
  const issueDate = getTodayIsoDate();
  return {
    business: {
      name: 'Meridian Studio LLC',
      logoDataUrl: SAMPLE_LOGO_DATA_URL,
      email: 'billing@meridianstudio.co',
      phone: '+1 (415) 890-4421',
      address: '548 Market Street, Suite 41200\nSan Francisco, CA 94104',
      website: 'meridianstudio.co',
    },
    client: {
      name: 'Northstar Ventures Inc.',
      email: 'accounts@northstarventures.io',
      phone: '+1 (212) 555-0194',
      address: '350 Hudson Street, 8th Floor\nNew York, NY 10014',
    },
    meta: {
      invoiceNumber: 'INV-2026-1042',
      issueDate,
      dueDate: addDaysToIsoDate(issueDate, 15),
      currency: 'USD',
    },
    items: [
      {
        id: createItemId(),
        description:
          'Product Design System Architecture\nToken hierarchy, Figma library, and component specs',
        quantity: 1,
        unitPrice: 4800,
      },
      {
        id: createItemId(),
        description:
          'Frontend Engineering & Interactive Prototyping\nReact + TypeScript billing and analytics modules',
        quantity: 32,
        unitPrice: 175,
      },
      {
        id: createItemId(),
        description:
          'Design QA & Accessibility Audit\nWCAG AA compliance pass and performance tuning',
        quantity: 8,
        unitPrice: 160,
      },
      {
        id: createItemId(),
        description: 'Executive Handoff Workshop & Documentation',
        quantity: 1,
        unitPrice: 950,
      },
    ],
    taxRate: 8.5,
    discountType: 'percentage',
    discountValue: 5,
    additional: {
      paymentInstructions:
        'Include invoice number in your payment reference. ACH and wire transfers carry zero processing fees.',
      bankDetails:
        'Mercury / Choice Financial Group\nAccount: Meridian Studio LLC\nRouting: 091311229 · Acct: 202498114502\nSWIFT: CHFGUS44',
      notes: 'Thank you for partnering with Meridian Studio on the Q4 product launch.',
      terms:
        'Payment is due within 15 days. Overdue balances accrue 1.5% monthly interest after a 7-day grace period.',
    },
  };
}
