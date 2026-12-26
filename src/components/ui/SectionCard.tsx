import type { ReactNode } from 'react';

interface SectionCardProps {
  id?: string;
  title: string;
  description?: string;
  icon: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}

export function SectionCard({
  id,
  title,
  description,
  icon,
  action,
  children,
}: SectionCardProps) {
  return (
    <section
      id={id}
      className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(24,24,27,0.03)] transition-all duration-200 hover:shadow-[0_2px_8px_rgba(24,24,27,0.04)] sm:p-6 dark:border-[#303A34] dark:bg-[#181D1B] dark:shadow-none dark:hover:border-[#3B4740]"
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-stone-200/80 bg-stone-50 text-zinc-700 dark:border-[#303A34] dark:bg-[#202724] dark:text-[#F1F5F2]">
            {icon}
          </div>
          <div>
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-zinc-900 dark:text-[#F1F5F2]">
              {title}
            </h2>
            {description && (
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-[#A0AAA4]">
                {description}
              </p>
            )}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {children}
    </section>
  );
}
