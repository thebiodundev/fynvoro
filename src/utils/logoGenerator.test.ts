import { describe, expect, it } from 'vitest';
import {
  createDefaultLogoConfig,
  extractInitialsFromBusinessName,
  generateLogoDataUrl,
  generateLogoSvg,
  LOGO_COLOR_PRESETS,
  LOGO_SHAPES,
  LOGO_STYLES,
  randomizeLogoConfig,
  sanitizeInitials,
} from './logoGenerator';

describe('Minimalist lettermark logo generator', () => {
  it('extracts crisp initials from multi-word, legal-suffix, and single-word business names', () => {
    expect(extractInitialsFromBusinessName('Meridian Studio LLC')).toBe('MS');
    expect(extractInitialsFromBusinessName('Northstar Ventures Inc.')).toBe('NV');
    expect(extractInitialsFromBusinessName('Apex Design Co.')).toBe('AD');
    expect(extractInitialsFromBusinessName('Fynvoro')).toBe('FY');
    expect(extractInitialsFromBusinessName('PayStack')).toBe('PS');
    expect(extractInitialsFromBusinessName('')).toBe('FV');
  });

  it('sanitizes manual initials to uppercase alphanumeric/ampersand up to 3 chars', () => {
    expect(sanitizeInitials('a&b')).toBe('A&B');
    expect(sanitizeInitials('  xyz123 ')).toBe('XYZ');
    expect(sanitizeInitials('<script>')).toBe('SCR');
  });

  it('generates valid, escaped SVG markup for every style and shape combination', () => {
    for (const style of LOGO_STYLES) {
      for (const shape of LOGO_SHAPES) {
        const config = {
          ...createDefaultLogoConfig('Meridian Studio LLC'),
          initials: 'M&S',
          style: style.id,
          font: style.defaultFont,
          shape: shape.id,
        };
        const svg = generateLogoSvg(config);
        expect(svg).toContain('<svg ');
        expect(svg).toContain('viewBox="0 0 256 256"');
        expect(svg).toContain('M&amp;S');
        expect(svg).toContain('</svg>');

        const dataUrl = generateLogoDataUrl(config);
        expect(dataUrl.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);
      }
    }
  });

  it('supports transparent and solid backgrounds cleanly', () => {
    const base = createDefaultLogoConfig('Northstar Ventures');

    const transparentNoShape = generateLogoSvg({
      ...base,
      shape: 'none',
      transparentBackground: true,
      textColor: '#18181B',
    });
    expect(transparentNoShape).not.toContain('width="256" height="256"');

    const transparentCircle = generateLogoSvg({
      ...base,
      shape: 'circle',
      transparentBackground: true,
      textColor: '#059669',
    });
    expect(transparentCircle).toContain('<circle');
    expect(transparentCircle).toContain('fill="none"');
    expect(transparentCircle).toContain('stroke="#059669"');

    const solidRounded = generateLogoSvg({
      ...base,
      shape: 'rounded',
      transparentBackground: false,
      backgroundColor: '#0F172A',
      textColor: '#FFFFFF',
    });
    expect(solidRounded).toContain('fill="#0F172A"');
  });

  it('includes all required professional color presets', () => {
    const names = LOGO_COLOR_PRESETS.map((c) => c.name.toLowerCase());
    expect(names).toEqual(
      expect.arrayContaining(['black', 'charcoal', 'emerald', 'navy', 'gold', 'white']),
    );
  });

  it('randomizes to a distinct style, shape, and palette while keeping initials intact', () => {
    const initial = createDefaultLogoConfig('Meridian Studio LLC');
    const next = randomizeLogoConfig(initial, () => 0.35);

    expect(next.initials).toBe('MS');
    expect(next.style).not.toBe(initial.style);
    expect(next.shape).not.toBe(initial.shape);
  });
});
