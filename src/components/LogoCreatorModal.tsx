import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Download,
  Loader2,
  Shuffle,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {
  downloadLogoPng,
  extractInitialsFromBusinessName,
  generateLogoDataUrl,
  LOGO_COLOR_PRESETS,
  LOGO_FONTS,
  LOGO_SHAPES,
  LOGO_STYLES,
  randomizeLogoConfig,
  sanitizeInitials,
  type LogoConfig,
  type LogoStyle,
} from '../utils/logoGenerator';
import { getInputClasses } from './ui/inputStyles';

interface LogoCreatorModalProps {
  isOpen: boolean;
  businessName: string;
  initialConfig: LogoConfig;
  onApply: (dataUrl: string, config: LogoConfig) => void;
  onClose: () => void;
  onSwitchToUpload: () => void;
}

export function LogoCreatorModal({
  isOpen,
  businessName,
  initialConfig,
  onApply,
  onClose,
  onSwitchToUpload,
}: LogoCreatorModalProps) {
  const [config, setConfig] = useState<LogoConfig>(initialConfig);
  const [isDownloadingPng, setIsDownloadingPng] = useState(false);
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setConfig(initialConfig);
      setDownloadFeedback(null);
    }
  }, [isOpen, initialConfig]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const previewDataUrl = useMemo(() => generateLogoDataUrl(config), [config]);

  if (!isOpen) return null;

  const derivedInitials = extractInitialsFromBusinessName(businessName);

  const handleStyleSelect = (styleId: LogoStyle) => {
    const styleMeta = LOGO_STYLES.find((s) => s.id === styleId);
    setConfig((prev) => ({
      ...prev,
      style: styleId,
      font: styleMeta ? styleMeta.defaultFont : prev.font,
    }));
  };

  const handleTransparentToggle = (transparent: boolean) => {
    setConfig((prev) => {
      // Keep letterforms readable on white paper when toggling transparency
      let nextTextColor = prev.textColor;
      if (transparent && prev.textColor.toUpperCase() === '#FFFFFF') {
        nextTextColor = '#18181B';
      } else if (
        !transparent &&
        prev.textColor.toUpperCase() === prev.backgroundColor.toUpperCase()
      ) {
        nextTextColor = prev.backgroundColor.toUpperCase() === '#FFFFFF' ? '#18181B' : '#FFFFFF';
      }
      return {
        ...prev,
        transparentBackground: transparent,
        textColor: nextTextColor,
      };
    });
  };

  const handleBackgroundColorSelect = (hex: string) => {
    setConfig((prev) => {
      let nextTextColor = prev.textColor;
      if (prev.textColor.toUpperCase() === hex.toUpperCase()) {
        nextTextColor = hex.toUpperCase() === '#FFFFFF' ? '#18181B' : '#FFFFFF';
      }
      return {
        ...prev,
        transparentBackground: false,
        backgroundColor: hex,
        textColor: nextTextColor,
      };
    });
  };

  const handleDownloadPng = async () => {
    setIsDownloadingPng(true);
    setDownloadFeedback(null);
    try {
      const filename = await downloadLogoPng(config);
      setDownloadFeedback(`Downloaded ${filename}`);
    } catch (error) {
      console.error('Logo PNG export failed:', error);
      setDownloadFeedback('Could not export PNG. Please try again.');
    } finally {
      setIsDownloadingPng(false);
    }
  };

  const handleApply = () => {
    const dataUrl = generateLogoDataUrl(config);
    onApply(dataUrl, config);
  };

  const isLowContrastOnPaper =
    config.transparentBackground && config.textColor.toUpperCase() === '#FFFFFF';

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/55 p-3 backdrop-blur-[2px] sm:p-6 dark:bg-black/70"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="logo-creator-title"
        className="flex max-h-[92vh] w-full max-w-[880px] flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-[#303A34] dark:bg-[#181D1B]"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-stone-200/90 px-5 py-4 sm:px-6 dark:border-[#303A34]">
          <div>
            <h2
              id="logo-creator-title"
              className="text-base font-semibold tracking-[-0.015em] text-zinc-950 dark:text-[#F1F5F2]"
            >
              Minimalist Logo Creator
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-[#A0AAA4]">
              Craft a crisp lettermark monogram for your invoices — generated locally in your browser.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfig((prev) => randomizeLogoConfig(prev))}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 text-xs font-medium text-zinc-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-emerald-800 dark:border-[#303A34] dark:bg-[#202724] dark:text-[#F1F5F2] dark:hover:border-emerald-500/50 dark:hover:bg-emerald-500/15 dark:hover:text-emerald-300"
            >
              <Shuffle className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Randomize</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close logo creator"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-stone-100 hover:text-zinc-800 dark:text-[#A0AAA4] dark:hover:bg-[#202724] dark:hover:text-[#F1F5F2]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body: Live Preview + Customization Controls */}
        <div className="grid flex-1 grid-cols-1 overflow-y-auto md:grid-cols-[340px_minmax(0,1fr)]">
          {/* Left Column: Large Live Preview + White A4 Paper Preview */}
          <div className="flex flex-col gap-5 border-b border-stone-200/80 bg-stone-50/70 p-5 md:border-r md:border-b-0 sm:p-6 dark:border-[#303A34] dark:bg-[#101312]">
            {/* Main Large Preview */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-[#A0AAA4]">
                  Live Preview
                </span>
                <span className="rounded-md border border-stone-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 dark:border-[#303A34] dark:bg-[#181D1B] dark:text-[#A0AAA4]">
                  {config.transparentBackground ? 'Transparent' : 'Solid'} · SVG / PNG
                </span>
              </div>
              <div className="logo-checkerboard flex h-52 items-center justify-center rounded-2xl border border-stone-200/90 p-6 shadow-inner dark:border-[#303A34]">
                <img
                  src={previewDataUrl}
                  alt="Generated lettermark logo preview"
                  className="h-36 w-36 object-contain transition-all duration-150"
                />
              </div>
              {isLowContrastOnPaper && (
                <p className="mt-2 text-[11px] text-amber-700 dark:text-amber-400">
                  White text on a transparent background will be invisible on white invoice paper. Pick a darker text color for print legibility.
                </p>
              )}
            </div>

            {/* White A4 Invoice Paper Preview */}
            <div>
              <span className="mb-2 block text-[11px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-[#A0AAA4]">
                On White A4 Invoice Paper
              </span>
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  color: '#18181B',
                  colorScheme: 'light',
                }}
                className="overflow-hidden rounded-xl border border-stone-200 shadow-xs dark:border-[#303A34]"
              >
                <div style={{ backgroundColor: '#059669' }} className="h-[3px] w-full" />
                <div className="flex items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <div className="mb-2">
                      <img
                        src={previewDataUrl}
                        alt="Logo on invoice paper"
                        className="h-10 max-w-[130px] object-contain object-left"
                      />
                    </div>
                    <p className="truncate text-[13px] font-bold tracking-[-0.02em] text-[#18181B]">
                      {businessName.trim() || 'Your Business Name'}
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-[#71717A]">
                      billing@company.com
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p
                      style={{ color: '#059669' }}
                      className="text-[9px] font-semibold tracking-[0.16em] uppercase"
                    >
                      Invoice
                    </p>
                    <p className="mt-0.5 text-[12px] font-bold text-[#18181B] tabular-nums">
                      INV-2026-1042
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {downloadFeedback && (
              <p
                role="status"
                className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-xs font-medium text-emerald-800 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300"
              >
                {downloadFeedback}
              </p>
            )}
          </div>

          {/* Right Column: Customization Controls */}
          <div className="space-y-5 p-5 sm:p-6">
            {/* Initials */}
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="logo-initials"
                  className="text-xs font-medium text-zinc-700 dark:text-[#F1F5F2]"
                >
                  Initials
                </label>
                {businessName.trim() && (
                  <button
                    type="button"
                    onClick={() =>
                      setConfig((prev) => ({
                        ...prev,
                        initials: derivedInitials,
                      }))
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 transition-colors hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
                  >
                    <Sparkles className="h-3 w-3" />
                    Use from business name ({derivedInitials})
                  </button>
                )}
              </div>
              <input
                id="logo-initials"
                type="text"
                maxLength={3}
                value={config.initials}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    initials: sanitizeInitials(e.target.value),
                  }))
                }
                placeholder="e.g., MS"
                className={`${getInputClasses()} font-semibold tracking-[0.12em] uppercase`}
              />
              <p className="mt-1 text-[11px] text-zinc-400 dark:text-[#A0AAA4]">
                1–3 characters (letters, numbers, or &amp;).
              </p>
            </div>

            {/* Design Variations */}
            <div>
              <span className="mb-2 block text-xs font-medium text-zinc-700 dark:text-[#F1F5F2]">
                Design Style
              </span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {LOGO_STYLES.map((style) => {
                  const active = config.style === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => handleStyleSelect(style.id)}
                      title={style.description}
                      className={`rounded-xl border px-2.5 py-2 text-center text-xs font-medium transition-all ${
                        active
                          ? 'border-emerald-600 bg-emerald-50/70 text-emerald-800 shadow-2xs dark:border-emerald-500 dark:bg-emerald-500/15 dark:text-emerald-300'
                          : 'border-stone-200 bg-white text-zinc-600 hover:border-stone-300 hover:bg-stone-50 hover:text-zinc-900 dark:border-[#303A34] dark:bg-[#202724] dark:text-[#A0AAA4] dark:hover:border-[#425048] dark:hover:text-[#F1F5F2]'
                      }`}
                    >
                      {style.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Font Treatment & Shape */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <span className="mb-2 block text-xs font-medium text-zinc-700 dark:text-[#F1F5F2]">
                  Typography
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {LOGO_FONTS.map((font) => {
                    const active = config.font === font.id;
                    return (
                      <button
                        key={font.id}
                        type="button"
                        onClick={() => setConfig((prev) => ({ ...prev, font: font.id }))}
                        style={{ fontFamily: font.family }}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all ${
                          active
                            ? 'border-emerald-600 bg-emerald-50/70 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'border-stone-200 bg-white text-zinc-600 hover:border-stone-300 hover:text-zinc-900 dark:border-[#303A34] dark:bg-[#202724] dark:text-[#A0AAA4] dark:hover:border-[#425048] dark:hover:text-[#F1F5F2]'
                        }`}
                      >
                        {font.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="mb-2 block text-xs font-medium text-zinc-700 dark:text-[#F1F5F2]">
                  Shape Treatment
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {LOGO_SHAPES.map((shape) => {
                    const active = config.shape === shape.id;
                    return (
                      <button
                        key={shape.id}
                        type="button"
                        onClick={() =>
                          setConfig((prev) => ({ ...prev, shape: shape.id }))
                        }
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all ${
                          active
                            ? 'border-emerald-600 bg-emerald-50/70 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'border-stone-200 bg-white text-zinc-600 hover:border-stone-300 hover:text-zinc-900 dark:border-[#303A34] dark:bg-[#202724] dark:text-[#A0AAA4] dark:hover:border-[#425048] dark:hover:text-[#F1F5F2]'
                        }`}
                      >
                        {shape.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Text Color */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-700 dark:text-[#F1F5F2]">
                  Letter Color
                </span>
                <span className="font-mono text-[11px] text-zinc-400 uppercase dark:text-[#A0AAA4]">
                  {config.textColor}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {LOGO_COLOR_PRESETS.map((preset) => {
                  const selected =
                    config.textColor.toUpperCase() === preset.hex.toUpperCase();
                  const isWhite = preset.hex.toUpperCase() === '#FFFFFF';
                  return (
                    <button
                      key={`text-${preset.name}`}
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({ ...prev, textColor: preset.hex }))
                      }
                      title={preset.name}
                      aria-label={`Letter color ${preset.name}`}
                      style={{ backgroundColor: preset.hex }}
                      className={`flex h-7 w-7 items-center justify-center rounded-full border transition-transform hover:scale-105 ${
                        selected
                          ? 'ring-2 ring-emerald-500 ring-offset-2 ring-offset-white dark:ring-offset-[#181D1B]'
                          : ''
                      } ${
                        isWhite
                          ? 'border-stone-300 dark:border-[#425048]'
                          : 'border-black/10 dark:border-white/15'
                      }`}
                    >
                      {selected && (
                        <Check
                          className={`h-3.5 w-3.5 ${
                            isWhite ? 'text-zinc-900' : 'text-white'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
                <label
                  title="Custom letter color"
                  className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-2.5 text-[11px] font-medium text-zinc-600 transition-colors hover:border-stone-300 dark:border-[#303A34] dark:bg-[#202724] dark:text-[#A0AAA4] dark:hover:border-[#425048] dark:hover:text-[#F1F5F2]"
                >
                  <input
                    type="color"
                    aria-label="Custom letter color"
                    value={config.textColor}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, textColor: e.target.value }))
                    }
                    className="h-3.5 w-3.5 cursor-pointer border-0 bg-transparent p-0"
                  />
                  Custom
                </label>
              </div>
            </div>

            {/* Background Color & Transparency */}
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-zinc-700 dark:text-[#F1F5F2]">
                  Background
                </span>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-600 dark:text-[#A0AAA4]">
                  <input
                    type="checkbox"
                    checked={config.transparentBackground}
                    onChange={(e) => handleTransparentToggle(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-stone-300 accent-emerald-600"
                  />
                  <span>Transparent background</span>
                </label>
              </div>
              <div
                className={`flex flex-wrap items-center gap-2 transition-opacity ${
                  config.transparentBackground ? 'opacity-45' : 'opacity-100'
                }`}
              >
                {LOGO_COLOR_PRESETS.map((preset) => {
                  const selected =
                    !config.transparentBackground &&
                    config.backgroundColor.toUpperCase() === preset.hex.toUpperCase();
                  const isWhite = preset.hex.toUpperCase() === '#FFFFFF';
                  return (
                    <button
                      key={`bg-${preset.name}`}
                      type="button"
                      onClick={() => handleBackgroundColorSelect(preset.hex)}
                      title={preset.name}
                      aria-label={`Background color ${preset.name}`}
                      style={{ backgroundColor: preset.hex }}
                      className={`flex h-7 w-7 items-center justify-center rounded-full border transition-transform hover:scale-105 ${
                        selected
                          ? 'ring-2 ring-emerald-500 ring-offset-2 ring-offset-white dark:ring-offset-[#181D1B]'
                          : ''
                      } ${
                        isWhite
                          ? 'border-stone-300 dark:border-[#425048]'
                          : 'border-black/10 dark:border-white/15'
                      }`}
                    >
                      {selected && (
                        <Check
                          className={`h-3.5 w-3.5 ${
                            isWhite ? 'text-zinc-900' : 'text-white'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
                <label
                  title="Custom background color"
                  className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-2.5 text-[11px] font-medium text-zinc-600 transition-colors hover:border-stone-300 dark:border-[#303A34] dark:bg-[#202724] dark:text-[#A0AAA4] dark:hover:border-[#425048] dark:hover:text-[#F1F5F2]"
                >
                  <input
                    type="color"
                    aria-label="Custom background color"
                    value={config.backgroundColor}
                    onChange={(e) => handleBackgroundColorSelect(e.target.value)}
                    className="h-3.5 w-3.5 cursor-pointer border-0 bg-transparent p-0"
                  />
                  Custom
                </label>
              </div>
            </div>

            {/* Visual Size */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="logo-visual-size"
                  className="text-xs font-medium text-zinc-700 dark:text-[#F1F5F2]"
                >
                  Visual Size
                </label>
                <span className="text-xs font-medium text-zinc-500 tabular-nums dark:text-[#A0AAA4]">
                  {config.size}%
                </span>
              </div>
              <input
                id="logo-visual-size"
                type="range"
                min={60}
                max={100}
                step={2}
                value={config.size}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, size: Number(e.target.value) }))
                }
                className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-stone-200 accent-emerald-600 dark:bg-[#303A34]"
              />
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200/90 bg-stone-50/70 px-5 py-3.5 sm:px-6 dark:border-[#303A34] dark:bg-[#141917]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 items-center rounded-xl border border-stone-200 bg-white px-3.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-stone-50 dark:border-[#303A34] dark:bg-[#202724] dark:text-[#F1F5F2] dark:hover:bg-[#262F2B]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onSwitchToUpload}
              title="Upload logo instead"
              aria-label="Upload logo instead"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium text-zinc-500 transition-colors hover:bg-stone-100 hover:text-zinc-900 dark:text-[#A0AAA4] dark:hover:bg-[#202724] dark:hover:text-[#F1F5F2]"
            >
              <Upload className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Upload Instead</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={isDownloadingPng}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 text-xs font-medium text-zinc-700 shadow-2xs transition-all hover:border-stone-300 hover:bg-stone-50 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#303A34] dark:bg-[#202724] dark:text-[#F1F5F2] dark:hover:border-[#425048] dark:hover:bg-[#262F2B]"
            >
              {isDownloadingPng ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span>Download PNG</span>
            </button>

            <button
              type="button"
              onClick={handleApply}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white shadow-xs transition-all hover:bg-emerald-700 active:scale-[0.99] dark:hover:bg-emerald-500"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Use This Logo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
