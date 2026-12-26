import type { InvoiceData, ValidationIssue, ValidationResult } from '../types/invoice';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateInvoice(invoice: InvoiceData): ValidationResult {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const fieldErrors: Record<string, string> = {};

  const addError = (
    field: string,
    section: ValidationIssue['section'],
    message: string,
  ) => {
    errors.push({ field, section, message, severity: 'error' });
    fieldErrors[field] = message;
  };

  const addWarning = (
    field: string,
    section: ValidationIssue['section'],
    message: string,
  ) => {
    warnings.push({ field, section, message, severity: 'warning' });
  };

  if (!invoice.business.name.trim()) {
    addError('business.name', 'business', 'Business name is required.');
  }

  if (invoice.business.email.trim() && !EMAIL_PATTERN.test(invoice.business.email.trim())) {
    addWarning('business.email', 'business', 'Business email format looks invalid.');
  }

  if (!invoice.client.name.trim()) {
    addError('client.name', 'client', 'Customer name is required.');
  }

  if (invoice.client.email.trim() && !EMAIL_PATTERN.test(invoice.client.email.trim())) {
    addWarning('client.email', 'client', 'Customer email format looks invalid.');
  }

  if (!invoice.meta.invoiceNumber.trim()) {
    addError('meta.invoiceNumber', 'meta', 'Invoice number is required.');
  }

  if (!invoice.meta.issueDate.trim()) {
    addError('meta.issueDate', 'meta', 'Invoice date is required.');
  }

  if (
    invoice.meta.issueDate.trim() &&
    invoice.meta.dueDate.trim() &&
    invoice.meta.dueDate < invoice.meta.issueDate
  ) {
    addWarning('meta.dueDate', 'meta', 'Due date is earlier than the invoice date.');
  }

  if (invoice.items.length === 0) {
    addError('items', 'items', 'Add at least one invoice line item.');
  } else {
    const describedItems = invoice.items.filter(
      (item) => item.description.trim().length > 0,
    );
    if (describedItems.length === 0) {
      addError('items', 'items', 'Provide a description for at least one line item.');
    }

    invoice.items.forEach((item, index) => {
      if (item.quantity < 0 || item.unitPrice < 0) {
        addError(
          `items.${item.id}`,
          'items',
          `Item #${index + 1} cannot have negative quantity or price.`,
        );
      }
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    fieldErrors,
  };
}
