export type CurrencyCode =
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'NGN'
  | 'CAD'
  | 'AUD'
  | 'CHF'
  | 'JPY'
  | 'INR'
  | 'SEK'
  | 'SGD';

export type DiscountType = 'percentage' | 'fixed';

export interface BusinessInfo {
  name: string;
  logoDataUrl: string | null;
  email: string;
  phone: string;
  address: string;
  website: string;
}

export interface ClientInfo {
  name: string;
  email: string;
  phone: string;
  address: string;
}

export interface InvoiceMeta {
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  currency: CurrencyCode;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceAdditional {
  paymentInstructions: string;
  bankDetails: string;
  notes: string;
  terms: string;
}

export interface InvoiceData {
  business: BusinessInfo;
  client: ClientInfo;
  meta: InvoiceMeta;
  items: InvoiceLineItem[];
  taxRate: number;
  discountType: DiscountType;
  discountValue: number;
  additional: InvoiceAdditional;
}

export interface InvoiceTotals {
  subtotal: number;
  discountAmount: number;
  taxableAmount: number;
  taxAmount: number;
  total: number;
  validItemCount: number;
}

export type ValidationSection = 'business' | 'client' | 'meta' | 'items';

export interface ValidationIssue {
  field: string;
  section: ValidationSection;
  message: string;
  severity: 'error' | 'warning';
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  fieldErrors: Record<string, string>;
}
