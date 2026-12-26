import type { ReactNode } from 'react';

interface FieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}

export function Field({
  label,
  htmlFor,
  required,
  error,
  hint,
  children,
  className = '',
}: FieldProps) {
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label
          htmlFor={htmlFor}
          className="text-xs font-medium tracking-[-0.005em] text-zinc-700 dark:text-[#F1F5F2]"
        >
          {label}
          {required && (
            <span className="ml-0.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {hint && (
          <span className="text-[11px] text-zinc-400 dark:text-[#A0AAA4]">{hint}</span>
        )}
      </div>
      {children}
      {error && (
        <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
