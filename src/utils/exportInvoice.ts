import { toCanvas, toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { getSuggestedPdfFilename, sanitizePdfFilename } from './filename';
import { A4_HEIGHT_PX, A4_WIDTH_PX } from './pagination';

function sanitizeFilenamePart(raw: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9-_]+/g, '-').replace(/^-+|-+$/g, '');
  return cleaned || 'Invoice';
}

async function waitForAssets(elements: HTMLElement[]): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready;
  }

  const images = elements.flatMap((el) => Array.from(el.querySelectorAll('img')));
  await Promise.all(
    images.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
          }
          const done = () => resolve();
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
        }),
    ),
  );
}

export async function exportInvoiceToPdf(
  pageElements: HTMLElement[],
  invoiceNumber: string,
  customFilename?: string,
): Promise<string> {
  if (pageElements.length === 0) {
    throw new Error('No invoice pages found to export.');
  }

  await waitForAssets(pageElements);

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidthMm = 210;
  const pageHeightMm = 297;

  for (let i = 0; i < pageElements.length; i += 1) {
    const pageEl = pageElements[i];
    const dataUrl = await toPng(pageEl, {
      cacheBust: true,
      pixelRatio: 2.25,
      width: A4_WIDTH_PX,
      height: A4_HEIGHT_PX,
      backgroundColor: '#ffffff',
      style: {
        transform: 'none',
        margin: '0',
      },
    });

    if (i > 0) {
      pdf.addPage('a4', 'portrait');
    }

    pdf.addImage(dataUrl, 'PNG', 0, 0, pageWidthMm, pageHeightMm, undefined, 'FAST');
  }

  const filename =
    (customFilename ? sanitizePdfFilename(customFilename) : null) ??
    `${getSuggestedPdfFilename(invoiceNumber)}.pdf`;
  pdf.save(filename);
  return filename;
}

export async function exportInvoiceToPng(
  pageElements: HTMLElement[],
  invoiceNumber: string,
): Promise<string> {
  if (pageElements.length === 0) {
    throw new Error('No invoice pages found to export.');
  }

  await waitForAssets(pageElements);

  const pixelRatio = 2;
  const canvases: HTMLCanvasElement[] = [];

  for (const pageEl of pageElements) {
    const canvas = await toCanvas(pageEl, {
      cacheBust: true,
      pixelRatio,
      width: A4_WIDTH_PX,
      height: A4_HEIGHT_PX,
      backgroundColor: '#ffffff',
      style: {
        transform: 'none',
        margin: '0',
      },
    });
    canvases.push(canvas);
  }

  let outputDataUrl: string;

  if (canvases.length === 1) {
    outputDataUrl = canvases[0].toDataURL('image/png');
  } else {
    const gapPx = 24 * pixelRatio;
    const width = A4_WIDTH_PX * pixelRatio;
    const height =
      canvases.length * A4_HEIGHT_PX * pixelRatio + (canvases.length - 1) * gapPx;

    const combined = document.createElement('canvas');
    combined.width = width;
    combined.height = height;
    const ctx = combined.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize canvas context for PNG export.');
    }

    ctx.fillStyle = '#f4f4f5';
    ctx.fillRect(0, 0, width, height);

    canvases.forEach((pageCanvas, idx) => {
      const offsetY = idx * (A4_HEIGHT_PX * pixelRatio + gapPx);
      ctx.drawImage(pageCanvas, 0, offsetY);
    });

    outputDataUrl = combined.toDataURL('image/png');
  }

  const filename = `Fynvoro-${sanitizeFilenamePart(invoiceNumber)}.png`;
  const link = document.createElement('a');
  link.href = outputDataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return filename;
}
