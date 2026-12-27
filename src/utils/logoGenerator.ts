export type LogoStyle = 'classic' | 'geometric' | 'bold' | 'elegant' | 'minimal';
export type LogoFont = 'sans' | 'serif' | 'geometric' | 'mono';
export type LogoShape = 'none' | 'circle' | 'square' | 'rounded';

export interface LogoConfig {
  initials: string;
  style: LogoStyle;
  font: LogoFont;
  textColor: string;
  backgroundColor: string;
  transparentBackground: boolean;
  shape: LogoShape;
  size: number; // 60 to 100 (percentage scale)
}

export interface ColorPreset {
  name: string;
  hex: string;
}

export const LOGO_COLOR_PRESETS: ColorPreset[] = [
  { name: 'Black', hex: '#09090B' },
  { name: 'Charcoal', hex: '#18181B' },
  { name: 'Emerald', hex: '#059669' },
  { name: 'Navy', hex: '#0F172A' },
  { name: 'Gold', hex: '#B48A3E' },
  { name: 'White', hex: '#FFFFFF' },
];

export const LOGO_STYLES: Array<{
  id: LogoStyle;
  label: string;
  description: string;
  defaultFont: LogoFont;
}> = [
  {
    id: 'classic',
    label: 'Classic',
    description: 'Timeless framed monogram',
    defaultFont: 'serif',
  },
  {
    id: 'geometric',
    label: 'Geometric',
    description: 'Architectural hairline frame',
    defaultFont: 'geometric',
  },
  {
    id: 'bold',
    label: 'Bold',
    description: 'Strong modern typography',
    defaultFont: 'sans',
  },
  {
    id: 'elegant',
    label: 'Elegant',
    description: 'Refined editorial serif',
    defaultFont: 'serif',
  },
  {
    id: 'minimal',
    label: 'Minimal',
    description: 'Clean understated sans',
    defaultFont: 'sans',
  },
];

export const LOGO_FONTS: Array<{
  id: LogoFont;
  label: string;
  family: string;
}> = [
  {
    id: 'sans',
    label: 'Sans',
    family: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  {
    id: 'serif',
    label: 'Serif',
    family: 'Georgia, "Times New Roman", Times, serif',
  },
  {
    id: 'geometric',
    label: 'Geometric',
    family: '"Avenir Next", Futura, "Century Gothic", Inter, sans-serif',
  },
  {
    id: 'mono',
    label: 'Mono',
    family: 'ui-monospace, "SF Mono", Menlo, Monaco, Consolas, monospace',
  },
];

export const LOGO_SHAPES: Array<{
  id: LogoShape;
  label: string;
}> = [
  { id: 'none', label: 'None' },
  { id: 'circle', label: 'Circle' },
  { id: 'square', label: 'Square' },
  { id: 'rounded', label: 'Rounded' },
];

const LEGAL_SUFFIXES = new Set([
  'llc',
  'inc',
  'incorporated',
  'ltd',
  'limited',
  'corp',
  'corporation',
  'co',
  'company',
  'plc',
  'gmbh',
  'llp',
  'lp',
  'sa',
  'sas',
  'pty',
  'ag',
]);

export function sanitizeInitials(raw: string): string {
  const cleaned = raw
    .replace(/[^a-zA-Z0-9&]/g, '')
    .toUpperCase()
    .slice(0, 3);
  return cleaned;
}

export function extractInitialsFromBusinessName(businessName: string): string {
  const trimmed = businessName.trim();
  if (!trimmed) return 'FV';

  const rawWords = trimmed
    .split(/[\s\-_/.,]+/)
    .map((w) => w.replace(/[^a-zA-Z0-9]/g, ''))
    .filter(Boolean);

  if (rawWords.length === 0) return 'FV';

  const meaningfulWords = rawWords.filter(
    (word) => !LEGAL_SUFFIXES.has(word.toLowerCase()),
  );
  const words = meaningfulWords.length > 0 ? meaningfulWords : rawWords;

  if (words.length === 1) {
    const word = words[0];
    if (word.length === 1) return word.toUpperCase();
    // Prefer camelCase/PascalCase uppercase letters if present (e.g. "PayStack" -> "PS")
    const capitals = word.slice(1).match(/[A-Z]/g);
    if (capitals && capitals.length > 0) {
      return `${word[0]}${capitals[0]}`.toUpperCase();
    }
    return word.slice(0, 2).toUpperCase();
  }

  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function createDefaultLogoConfig(businessName = ''): LogoConfig {
  return {
    initials: extractInitialsFromBusinessName(businessName),
    style: 'minimal',
    font: 'sans',
    textColor: '#FFFFFF',
    backgroundColor: '#18181B',
    transparentBackground: false,
    shape: 'rounded',
    size: 92,
  };
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getFontFamily(font: LogoFont): string {
  return LOGO_FONTS.find((f) => f.id === font)?.family ?? LOGO_FONTS[0].family;
}

function clampSize(size: number): number {
  if (!Number.isFinite(size)) return 92;
  return Math.min(100, Math.max(60, Math.round(size)));
}

function getTypographyMetrics(
  style: LogoStyle,
  initialsLength: number,
  hasShape: boolean,
): { fontSize: number; fontWeight: number; letterSpacing: number; yOffset: number } {
  const lenFactor = initialsLength <= 1 ? 1.18 : initialsLength === 2 ? 1 : 0.78;
  const shapeFactor = hasShape ? 0.92 : 1.08;

  switch (style) {
    case 'bold':
      return {
        fontSize: Math.round(98 * lenFactor * shapeFactor),
        fontWeight: 800,
        letterSpacing: initialsLength > 1 ? -4 : 0,
        yOffset: 4,
      };
    case 'classic':
      return {
        fontSize: Math.round(88 * lenFactor * shapeFactor),
        fontWeight: 600,
        letterSpacing: initialsLength > 1 ? 4 : 0,
        yOffset: 5,
      };
    case 'geometric':
      return {
        fontSize: Math.round(84 * lenFactor * shapeFactor),
        fontWeight: 600,
        letterSpacing: initialsLength > 1 ? 7 : 0,
        yOffset: 4,
      };
    case 'elegant':
      return {
        fontSize: Math.round(94 * lenFactor * shapeFactor),
        fontWeight: 400,
        letterSpacing: initialsLength > 1 ? 8 : 0,
        yOffset: 5,
      };
    case 'minimal':
    default:
      return {
        fontSize: Math.round(90 * lenFactor * shapeFactor),
        fontWeight: 500,
        letterSpacing: initialsLength > 1 ? 2 : 0,
        yOffset: 4,
      };
  }
}

function renderOuterShape(
  shape: LogoShape,
  backgroundColor: string,
  textColor: string,
  transparentBackground: boolean,
): string {
  if (shape === 'none') {
    if (transparentBackground) return '';
    return `<rect x="0" y="0" width="256" height="256" rx="16" fill="${escapeXml(backgroundColor)}" />`;
  }

  const fill = transparentBackground ? 'none' : escapeXml(backgroundColor);
  const stroke = transparentBackground
    ? ` stroke="${escapeXml(textColor)}" stroke-width="7"`
    : '';

  switch (shape) {
    case 'circle':
      return `<circle cx="128" cy="128" r="114" fill="${fill}"${stroke} />`;
    case 'square':
      return `<rect x="14" y="14" width="228" height="228" rx="6" fill="${fill}"${stroke} />`;
    case 'rounded':
      return `<rect x="14" y="14" width="228" height="228" rx="48" fill="${fill}"${stroke} />`;
  }
}

function renderStyleAccents(config: LogoConfig): string {
  const strokeColor = escapeXml(config.textColor);
  const { style, shape, transparentBackground } = config;

  if (style === 'classic') {
    if (shape === 'circle') {
      return `<circle cx="128" cy="128" r="98" fill="none" stroke="${strokeColor}" stroke-opacity="0.32" stroke-width="2.5" />`;
    }
    if (shape === 'square') {
      return `<rect x="28" y="28" width="200" height="200" rx="2" fill="none" stroke="${strokeColor}" stroke-opacity="0.32" stroke-width="2.5" />`;
    }
    if (shape === 'rounded') {
      return `<rect x="28" y="28" width="200" height="200" rx="36" fill="none" stroke="${strokeColor}" stroke-opacity="0.32" stroke-width="2.5" />`;
    }
    // Unframed classic monogram: refined horizontal rules top & bottom
    return `
      <line x1="56" y1="54" x2="200" y2="54" stroke="${strokeColor}" stroke-opacity="0.4" stroke-width="2.5" />
      <line x1="56" y1="202" x2="200" y2="202" stroke="${strokeColor}" stroke-opacity="0.4" stroke-width="2.5" />
    `;
  }

  if (style === 'geometric') {
    if (shape === 'circle') {
      return `
        <circle cx="128" cy="128" r="100" fill="none" stroke="${strokeColor}" stroke-opacity="0.28" stroke-width="2" />
        <line x1="88" y1="184" x2="168" y2="184" stroke="${strokeColor}" stroke-opacity="0.55" stroke-width="3" stroke-linecap="round" />
      `;
    }
    if (shape === 'none') {
      // Crisp geometric open corner brackets
      return `
        <path d="M40 76V40H76M180 40H216V76M216 180V216H180M76 216H40V180" fill="none" stroke="${strokeColor}" stroke-opacity="0.7" stroke-width="5" stroke-linecap="square" />
      `;
    }
    const innerRx = shape === 'rounded' ? 32 : 2;
    return `
      <rect x="30" y="30" width="196" height="196" rx="${innerRx}" fill="none" stroke="${strokeColor}" stroke-opacity="0.32" stroke-width="2.5" />
      <line x1="94" y1="186" x2="162" y2="186" stroke="${strokeColor}" stroke-opacity="0.55" stroke-width="3" stroke-linecap="round" />
    `;
  }

  if (style === 'elegant') {
    // Subtle editorial hairline rule beneath the serif initials
    const y = shape === 'none' ? 186 : 182;
    const x1 = shape === 'circle' ? 92 : 84;
    const x2 = shape === 'circle' ? 164 : 172;
    return `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${strokeColor}" stroke-opacity="0.45" stroke-width="2" stroke-linecap="round" />`;
  }

  if (style === 'bold' && shape !== 'none' && !transparentBackground) {
    // Subtle precision accent bar at bottom-right corner inside the badge
    const accentY = shape === 'circle' ? 184 : 192;
    return `<rect x="108" y="${accentY}" width="40" height="5" rx="2.5" fill="${strokeColor}" fill-opacity="0.35" />`;
  }

  return '';
}

export function generateLogoSvg(config: LogoConfig): string {
  const safeInitials = sanitizeInitials(config.initials) || 'FV';
  const fontFamily = getFontFamily(config.font);
  const clampedSize = clampSize(config.size);
  const scale = Number((clampedSize / 100).toFixed(3));
  const hasShape = config.shape !== 'none';

  const metrics = getTypographyMetrics(config.style, safeInitials.length, hasShape);
  const outerShapeSvg = renderOuterShape(
    config.shape,
    config.backgroundColor,
    config.textColor,
    config.transparentBackground,
  );
  const accentSvg = renderStyleAccents(config);

  const textY = 128 + metrics.yOffset;
  const letterSpacingAttr =
    metrics.letterSpacing !== 0 ? ` letter-spacing="${metrics.letterSpacing}"` : '';

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 256 256" fill="none">`,
    `  <g transform="translate(128 128) scale(${scale}) translate(-128 -128)">`,
    outerShapeSvg ? `    ${outerShapeSvg}` : '',
    accentSvg ? `    ${accentSvg.trim()}` : '',
    `    <text x="128" y="${textY}" text-anchor="middle" dominant-baseline="central" fill="${escapeXml(config.textColor)}" font-family="${escapeXml(fontFamily)}" font-size="${metrics.fontSize}" font-weight="${metrics.fontWeight}"${letterSpacingAttr}>${escapeXml(safeInitials)}</text>`,
    `  </g>`,
    `</svg>`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function generateLogoDataUrl(config: LogoConfig): string {
  return svgToDataUrl(generateLogoSvg(config));
}

const CURATED_RANDOM_PALETTES: Array<{
  textColor: string;
  backgroundColor: string;
  transparentBackground: boolean;
}> = [
  { textColor: '#FFFFFF', backgroundColor: '#18181B', transparentBackground: false },
  { textColor: '#FFFFFF', backgroundColor: '#059669', transparentBackground: false },
  { textColor: '#FFFFFF', backgroundColor: '#0F172A', transparentBackground: false },
  { textColor: '#B48A3E', backgroundColor: '#09090B', transparentBackground: false },
  { textColor: '#B48A3E', backgroundColor: '#0F172A', transparentBackground: false },
  { textColor: '#FFFFFF', backgroundColor: '#09090B', transparentBackground: false },
  { textColor: '#18181B', backgroundColor: '#FFFFFF', transparentBackground: true },
  { textColor: '#059669', backgroundColor: '#FFFFFF', transparentBackground: true },
  { textColor: '#0F172A', backgroundColor: '#FFFFFF', transparentBackground: true },
  { textColor: '#B48A3E', backgroundColor: '#FFFFFF', transparentBackground: true },
];

export function randomizeLogoConfig(
  current: LogoConfig,
  randomFn: () => number = Math.random,
): LogoConfig {
  const styles: LogoStyle[] = ['classic', 'geometric', 'bold', 'elegant', 'minimal'];
  const shapes: LogoShape[] = ['rounded', 'square', 'circle', 'none'];

  // Pick a different style and shape when possible so every randomize feels fresh
  const otherStyles = styles.filter((s) => s !== current.style);
  const nextStyle = otherStyles[Math.floor(randomFn() * otherStyles.length)] ?? styles[0];
  const styleMeta = LOGO_STYLES.find((s) => s.id === nextStyle) ?? LOGO_STYLES[0];

  const otherShapes = shapes.filter((sh) => sh !== current.shape);
  const nextShape = otherShapes[Math.floor(randomFn() * otherShapes.length)] ?? shapes[0];

  const otherPalettes = CURATED_RANDOM_PALETTES.filter(
    (p) =>
      p.textColor !== current.textColor ||
      p.backgroundColor !== current.backgroundColor ||
      p.transparentBackground !== current.transparentBackground,
  );
  const palette =
    otherPalettes[Math.floor(randomFn() * otherPalettes.length)] ??
    CURATED_RANDOM_PALETTES[0];

  return {
    ...current,
    style: nextStyle,
    font: styleMeta.defaultFont,
    shape: nextShape,
    textColor: palette.textColor,
    backgroundColor: palette.backgroundColor,
    transparentBackground: palette.transparentBackground,
    size: 92,
  };
}

export async function renderLogoToPngDataUrl(
  config: LogoConfig,
  outputSize = 1024,
): Promise<string> {
  const svg = generateLogoSvg(config);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);

  try {
    if (typeof document !== 'undefined' && 'fonts' in document) {
      await document.fonts.ready;
    }

    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to load generated logo SVG.'));
      img.src = blobUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = outputSize;
    canvas.height = outputSize;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize canvas context for logo PNG export.');
    }

    ctx.clearRect(0, 0, outputSize, outputSize);
    ctx.drawImage(image, 0, 0, outputSize, outputSize);
    return canvas.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

export async function downloadLogoPng(config: LogoConfig): Promise<string> {
  const pngDataUrl = await renderLogoToPngDataUrl(config, 1024);
  const safeInitials = (sanitizeInitials(config.initials) || 'logo').toLowerCase();
  const filename = `fynvoro-logo-${safeInitials}.png`;

  const link = document.createElement('a');
  link.href = pngDataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  return filename;
}
