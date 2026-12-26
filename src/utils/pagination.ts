import type { InvoiceData, InvoiceLineItem } from '../types/invoice';

export interface PaginatedItem {
  item: InvoiceLineItem;
  index: number;
}

export interface InvoicePage {
  pageNumber: number;
  totalPages: number;
  isFirstPage: boolean;
  items: PaginatedItem[];
  showTableHeader: boolean;
  showEmptyItemsState: boolean;
  showSummary: boolean;
  showAdditional: boolean;
}

// A4 dimensions at 96 DPI: 794px x 1123px
export const A4_WIDTH_PX = 794;
export const A4_HEIGHT_PX = 1123;

const USABLE_PAGE_HEIGHT = 1005; // 1123 - 4 bar - 68 top/bottom padding - 46 footer clearance
const TABLE_HEADER_HEIGHT = 34;
const CONTINUATION_HEADER_HEIGHT = 64;

function countWrappedLines(text: string, charsPerLine: number): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\r?\n/).reduce((total, paragraph) => {
    const len = paragraph.trim().length;
    if (len === 0) return total + 1;
    return total + Math.max(1, Math.ceil(len / charsPerLine));
  }, 0);
}

function estimateFirstPageHeaderHeight(invoice: InvoiceData): number {
  const businessAddressLines = countWrappedLines(invoice.business.address, 50);
  const businessContactChars = [
    invoice.business.email.trim(),
    invoice.business.phone.trim(),
    invoice.business.website.trim(),
  ]
    .filter(Boolean)
    .join('   ').length;
  const businessContactLines =
    businessContactChars === 0 ? 0 : Math.ceil(businessContactChars / 58);

  const leftTopHeight =
    (invoice.business.logoDataUrl ? 52 : 0) +
    28 +
    businessAddressLines * 17 +
    (businessContactLines > 0 ? 8 + businessContactLines * 16 : 0);

  const rightTopHeight = 124;
  const topHeaderHeight = Math.max(leftTopHeight, rightTopHeight) + 20;

  const clientAddressLines = countWrappedLines(invoice.client.address, 52);
  const clientContactChars = [invoice.client.email.trim(), invoice.client.phone.trim()]
    .filter(Boolean)
    .join('   ').length;
  const clientContactLines =
    clientContactChars === 0 ? 0 : Math.ceil(clientContactChars / 58);
  const billToHeight =
    Math.max(
      90,
      32 +
        36 +
        clientAddressLines * 17 +
        (clientContactLines > 0 ? 6 + clientContactLines * 16 : 0),
    ) + 20;

  return topHeaderHeight + billToHeight;
}

function estimateItemRowHeight(item: InvoiceLineItem): number {
  const lines = Math.max(1, countWrappedLines(item.description, 56));
  return 20 + lines * 17;
}

function estimateSummaryHeight(invoice: InvoiceData): number {
  let rows = 1; // Subtotal
  if (invoice.discountValue > 0) rows += 1;
  if (invoice.taxRate > 0) rows += 1;
  return 20 + rows * 24 + 50;
}

export function hasAdditionalContent(invoice: InvoiceData): boolean {
  const { paymentInstructions, bankDetails, notes, terms } = invoice.additional;
  return Boolean(
    paymentInstructions.trim() ||
      bankDetails.trim() ||
      notes.trim() ||
      terms.trim(),
  );
}

function estimateAdditionalHeight(invoice: InvoiceData): number {
  if (!hasAdditionalContent(invoice)) return 0;

  const { paymentInstructions, bankDetails, notes, terms } = invoice.additional;
  const hasTopRow = Boolean(paymentInstructions.trim() || bankDetails.trim());
  const hasBottomRow = Boolean(notes.trim() || terms.trim());

  let height = 38; // mt-5 pt-4 divider

  if (hasTopRow) {
    const charsPerCol = paymentInstructions.trim() && bankDetails.trim() ? 50 : 100;
    const payLines = countWrappedLines(paymentInstructions, charsPerCol);
    const bankLines = countWrappedLines(bankDetails, charsPerCol);
    height += 22 + Math.max(payLines, bankLines) * 16.5 + (bankDetails.trim() ? 18 : 0);
  }

  if (hasBottomRow) {
    const charsPerCol = notes.trim() && terms.trim() ? 50 : 100;
    const notesLines = countWrappedLines(notes, charsPerCol);
    const termsLines = countWrappedLines(terms, charsPerCol);
    height += (hasTopRow ? 16 : 0) + 20 + Math.max(notesLines, termsLines) * 16.5;
  }

  return height;
}

export function paginateInvoice(invoice: InvoiceData): InvoicePage[] {
  const pages: InvoicePage[] = [];
  const firstPageHeaderHeight = estimateFirstPageHeaderHeight(invoice);
  const summaryHeight = estimateSummaryHeight(invoice);
  const additionalHeight = estimateAdditionalHeight(invoice);
  const showAdditionalSection = hasAdditionalContent(invoice);

  const visibleItems: PaginatedItem[] = invoice.items.map((item, index) => ({
    item,
    index,
  }));

  if (visibleItems.length === 0) {
    const emptyStateHeight = 96;
    const usedOnPage1 =
      firstPageHeaderHeight + TABLE_HEADER_HEIGHT + emptyStateHeight + summaryHeight;
    const additionalFitsOnPage1 =
      !showAdditionalSection || usedOnPage1 + additionalHeight <= USABLE_PAGE_HEIGHT;

    pages.push({
      pageNumber: 1,
      totalPages: additionalFitsOnPage1 ? 1 : 2,
      isFirstPage: true,
      items: [],
      showTableHeader: true,
      showEmptyItemsState: true,
      showSummary: true,
      showAdditional: showAdditionalSection && additionalFitsOnPage1,
    });

    if (showAdditionalSection && !additionalFitsOnPage1) {
      pages.push({
        pageNumber: 2,
        totalPages: 2,
        isFirstPage: false,
        items: [],
        showTableHeader: false,
        showEmptyItemsState: false,
        showSummary: false,
        showAdditional: true,
      });
    }

    return pages;
  }

  let currentPageItems: PaginatedItem[] = [];
  let isFirstPage = true;
  let currentUsedHeight = firstPageHeaderHeight + TABLE_HEADER_HEIGHT;

  for (const entry of visibleItems) {
    const rowHeight = estimateItemRowHeight(entry.item);

    if (
      currentPageItems.length > 0 &&
      currentUsedHeight + rowHeight > USABLE_PAGE_HEIGHT
    ) {
      pages.push({
        pageNumber: pages.length + 1,
        totalPages: 0,
        isFirstPage,
        items: currentPageItems,
        showTableHeader: true,
        showEmptyItemsState: false,
        showSummary: false,
        showAdditional: false,
      });

      isFirstPage = false;
      currentPageItems = [entry];
      currentUsedHeight = CONTINUATION_HEADER_HEIGHT + TABLE_HEADER_HEIGHT + rowHeight;
    } else {
      currentPageItems.push(entry);
      currentUsedHeight += rowHeight;
    }
  }

  // Place summary and additional details cleanly without overflow
  const summaryFitsOnCurrent = currentUsedHeight + summaryHeight <= USABLE_PAGE_HEIGHT;
  const bothFitOnCurrent =
    summaryFitsOnCurrent &&
    (!showAdditionalSection ||
      currentUsedHeight + summaryHeight + additionalHeight <= USABLE_PAGE_HEIGHT);

  if (bothFitOnCurrent) {
    pages.push({
      pageNumber: pages.length + 1,
      totalPages: 0,
      isFirstPage,
      items: currentPageItems,
      showTableHeader: true,
      showEmptyItemsState: false,
      showSummary: true,
      showAdditional: showAdditionalSection,
    });
  } else if (summaryFitsOnCurrent) {
    pages.push({
      pageNumber: pages.length + 1,
      totalPages: 0,
      isFirstPage,
      items: currentPageItems,
      showTableHeader: true,
      showEmptyItemsState: false,
      showSummary: true,
      showAdditional: false,
    });

    if (showAdditionalSection) {
      pages.push({
        pageNumber: pages.length + 1,
        totalPages: 0,
        isFirstPage: false,
        items: [],
        showTableHeader: false,
        showEmptyItemsState: false,
        showSummary: false,
        showAdditional: true,
      });
    }
  } else {
    pages.push({
      pageNumber: pages.length + 1,
      totalPages: 0,
      isFirstPage,
      items: currentPageItems,
      showTableHeader: true,
      showEmptyItemsState: false,
      showSummary: false,
      showAdditional: false,
    });

    const bothFitOnNewPage =
      !showAdditionalSection ||
      CONTINUATION_HEADER_HEIGHT + summaryHeight + additionalHeight <= USABLE_PAGE_HEIGHT;

    pages.push({
      pageNumber: pages.length + 1,
      totalPages: 0,
      isFirstPage: false,
      items: [],
      showTableHeader: false,
      showEmptyItemsState: false,
      showSummary: true,
      showAdditional: showAdditionalSection && bothFitOnNewPage,
    });

    if (showAdditionalSection && !bothFitOnNewPage) {
      pages.push({
        pageNumber: pages.length + 1,
        totalPages: 0,
        isFirstPage: false,
        items: [],
        showTableHeader: false,
        showEmptyItemsState: false,
        showSummary: false,
        showAdditional: true,
      });
    }
  }

  const totalPages = pages.length;
  return pages.map((page, idx) => ({
    ...page,
    pageNumber: idx + 1,
    totalPages,
  }));
}
