import { useRef, useState } from 'react';
import { Building2, ImagePlus, PenTool, Trash2, Upload } from 'lucide-react';
import type { BusinessInfo } from '../types/invoice';
import {
  createDefaultLogoConfig,
  extractInitialsFromBusinessName,
  type LogoConfig,
} from '../utils/logoGenerator';
import { LogoCreatorModal } from './LogoCreatorModal';
import { Field } from './ui/Field';
import { getInputClasses } from './ui/inputStyles';
import { SectionCard } from './ui/SectionCard';

interface BusinessDetailsProps {
  business: BusinessInfo;
  onChange: (updated: BusinessInfo) => void;
  fieldErrors: Record<string, string>;
  showErrors: boolean;
}

const MAX_LOGO_BYTES = 2 * 1024 * 1024; // 2MB

export function BusinessDetails({
  business,
  onChange,
  fieldErrors,
  showErrors,
}: BusinessDetailsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  const [savedLogoConfig, setSavedLogoConfig] = useState<LogoConfig | null>(null);
  const [creatorInitialConfig, setCreatorInitialConfig] = useState<LogoConfig>(() =>
    createDefaultLogoConfig(business.name),
  );

  const updateField = <K extends keyof BusinessInfo>(key: K, value: BusinessInfo[K]) => {
    onChange({ ...business, [key]: value });
  };

  const handleLogoFile = (file: File | undefined) => {
    if (!file) return;
    setLogoError(null);

    if (!file.type.startsWith('image/')) {
      setLogoError('Please upload a PNG, JPG, WebP, or SVG image.');
      return;
    }

    if (file.size > MAX_LOGO_BYTES) {
      setLogoError('Logo image must be 2 MB or smaller.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateField('logoDataUrl', reader.result);
      }
    };
    reader.onerror = () => {
      setLogoError('Could not read the selected image. Please try another file.');
    };
    reader.readAsDataURL(file);
  };

  const handleOpenCreator = () => {
    if (savedLogoConfig) {
      if (savedLogoConfig.initials === 'FV' && business.name.trim()) {
        setCreatorInitialConfig({
          ...savedLogoConfig,
          initials: extractInitialsFromBusinessName(business.name),
        });
      } else {
        setCreatorInitialConfig(savedLogoConfig);
      }
    } else {
      setCreatorInitialConfig(createDefaultLogoConfig(business.name));
    }
    setIsCreatorOpen(true);
  };

  const handleApplyCreatedLogo = (dataUrl: string, config: LogoConfig) => {
    setLogoError(null);
    setSavedLogoConfig(config);
    updateField('logoDataUrl', dataUrl);
    setIsCreatorOpen(false);
  };

  return (
    <SectionCard
      id="section-business"
      title="Your Business"
      description="Sender details displayed at the top of the invoice"
      icon={<Building2 className="h-4 w-4" />}
    >
      <div className="space-y-4">
        {/* Logo uploader & Lettermark Creator */}
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-zinc-700 dark:text-[#F1F5F2]">
              Business Logo
            </span>
            <button
              type="button"
              onClick={handleOpenCreator}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 shadow-2xs transition-colors hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-emerald-800 dark:border-[#303A34] dark:bg-[#202724] dark:text-[#F1F5F2] dark:hover:border-emerald-500/45 dark:hover:bg-emerald-500/15 dark:hover:text-emerald-300"
            >
              <PenTool className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
              <span>Create a Logo</span>
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            className="hidden"
            onChange={(e) => {
              handleLogoFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />

          {business.logoDataUrl ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50/70 p-3 dark:border-[#303A34] dark:bg-[#202724]">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg border border-stone-200 bg-white p-1.5 shadow-2xs dark:border-[#303A34] dark:bg-white/95">
                  <img
                    src={business.logoDataUrl}
                    alt="Business logo preview"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <div>
                  <p className="text-xs font-medium text-zinc-800 dark:text-[#F1F5F2]">
                    Logo ready
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-[#A0AAA4]">
                    Stored locally in browser memory
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-stone-300 hover:bg-stone-50 dark:border-[#303A34] dark:bg-[#181D1B] dark:text-[#F1F5F2] dark:hover:border-[#425048] dark:hover:bg-[#262F2B]"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Replace
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLogoError(null);
                    updateField('logoDataUrl', null);
                  }}
                  aria-label="Remove business logo"
                  className="inline-flex items-center justify-center rounded-lg border border-transparent p-1.5 text-zinc-400 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:text-[#A0AAA4] dark:hover:border-rose-500/35 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleLogoFile(e.dataTransfer.files?.[0]);
              }}
              className={`group flex w-full items-center gap-3.5 rounded-xl border border-dashed px-4 py-3.5 text-left transition-all ${
                isDragging
                  ? 'border-emerald-500 bg-emerald-50/60 dark:border-emerald-400 dark:bg-emerald-500/15'
                  : 'border-stone-300 bg-stone-50/50 hover:border-emerald-500/70 hover:bg-emerald-50/30 dark:border-[#303A34] dark:bg-[#202724]/70 dark:hover:border-emerald-500/60 dark:hover:bg-emerald-500/10'
              }`}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-white text-zinc-500 transition-colors group-hover:border-emerald-200 group-hover:text-emerald-600 dark:border-[#303A34] dark:bg-[#181D1B] dark:text-[#A0AAA4] dark:group-hover:border-emerald-500/40 dark:group-hover:text-emerald-400">
                <ImagePlus className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-zinc-800 dark:text-[#F1F5F2]">
                  Upload logo or drag & drop
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-[#A0AAA4]">
                  PNG, JPG, WebP, or SVG up to 2 MB
                </p>
              </div>
              <span className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-600 transition-colors group-hover:border-emerald-200 group-hover:text-emerald-700 dark:border-[#303A34] dark:bg-[#181D1B] dark:text-[#F1F5F2] dark:group-hover:border-emerald-500/40 dark:group-hover:text-emerald-300">
                Browse
              </span>
            </button>
          )}

          {logoError && (
            <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400" role="alert">
              {logoError}
            </p>
          )}
        </div>

        <Field
          label="Business Name"
          htmlFor="business-name"
          required
          error={showErrors ? fieldErrors['business.name'] : undefined}
        >
          <input
            id="business-name"
            type="text"
            value={business.name}
            onChange={(e) => updateField('name', e.target.value)}
            placeholder="e.g., Meridian Studio LLC"
            className={getInputClasses(showErrors && Boolean(fieldErrors['business.name']))}
          />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Email" htmlFor="business-email">
            <input
              id="business-email"
              type="email"
              value={business.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="billing@company.com"
              className={getInputClasses()}
            />
          </Field>

          <Field label="Phone Number" htmlFor="business-phone">
            <input
              id="business-phone"
              type="tel"
              value={business.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              placeholder="+1 (415) 555-0192"
              className={getInputClasses()}
            />
          </Field>
        </div>

        <Field label="Website" htmlFor="business-website">
          <input
            id="business-website"
            type="text"
            value={business.website}
            onChange={(e) => updateField('website', e.target.value)}
            placeholder="company.com"
            className={getInputClasses()}
          />
        </Field>

        <Field label="Business Address" htmlFor="business-address">
          <textarea
            id="business-address"
            rows={3}
            value={business.address}
            onChange={(e) => updateField('address', e.target.value)}
            placeholder={'548 Market Street, Suite 41200\nSan Francisco, CA 94104'}
            className={`${getInputClasses()} resize-none leading-relaxed`}
          />
        </Field>
      </div>

      <LogoCreatorModal
        isOpen={isCreatorOpen}
        businessName={business.name}
        initialConfig={creatorInitialConfig}
        onApply={handleApplyCreatedLogo}
        onClose={() => setIsCreatorOpen(false)}
        onSwitchToUpload={() => {
          setIsCreatorOpen(false);
          window.setTimeout(() => fileInputRef.current?.click(), 50);
        }}
      />
    </SectionCard>
  );
}
