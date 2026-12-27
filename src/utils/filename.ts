// Disallowed characters across macOS, Windows, and Linux filesystems plus ASCII control chars
const INVALID_FILENAME_CHARS_GLOBAL = /[<>:"/\\|?*\u0000-\u001f\u007f]+/g; // eslint-disable-line no-control-regex
const INVALID_FILENAME_CHARS_TEST = /[<>:"/\\|?*\u0000-\u001f\u007f]/; // eslint-disable-line no-control-regex

export function hasInvalidFilenameChars(raw: string): boolean {
  return INVALID_FILENAME_CHARS_TEST.test(raw);
}

export function getSuggestedPdfFilename(invoiceNumber: string): string {
  const cleanedNumber = invoiceNumber
    .replace(INVALID_FILENAME_CHARS_GLOBAL, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/(\.pdf)+$/i, '')
    .replace(/^[\s.]+|[\s.]+$/g, '');

  return cleanedNumber ? `Invoice-${cleanedNumber}` : 'Invoice';
}

export function sanitizePdfFilename(raw: string): string | null {
  const stripped = raw
    .replace(INVALID_FILENAME_CHARS_GLOBAL, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!stripped) return null;

  // Strip one or more trailing .pdf extensions (case-insensitive) to avoid duplicates
  const base = stripped
    .replace(/(?:\.pdf)+$/i, '')
    .replace(/^[\s.]+|[\s.]+$/g, '')
    .trim();

  if (!base) return null;

  return `${base}.pdf`;
}

export interface FilenameValidationResult {
  isValid: boolean;
  filename: string | null;
  error?: string;
}

export function validatePdfFilename(raw: string): FilenameValidationResult {
  if (!raw.trim()) {
    return {
      isValid: false,
      filename: null,
      error: 'Please enter a PDF filename.',
    };
  }

  const sanitized = sanitizePdfFilename(raw);
  if (!sanitized) {
    return {
      isValid: false,
      filename: null,
      error: 'Filename must include at least one valid character.',
    };
  }

  return {
    isValid: true,
    filename: sanitized,
  };
}
