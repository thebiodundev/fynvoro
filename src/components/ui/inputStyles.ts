const inputBaseClasses =
  'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 transition-all duration-150 focus:outline-none focus:ring-2 dark:bg-[#101312] dark:text-[#F1F5F2] dark:placeholder:text-[#6B7770]';

export function getInputClasses(hasError?: boolean): string {
  return `${inputBaseClasses} ${
    hasError
      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15 dark:border-rose-500/60 dark:focus:border-rose-400 dark:focus:ring-rose-500/20'
      : 'border-stone-200 hover:border-stone-300 focus:border-emerald-600 focus:ring-emerald-600/15 dark:border-[#303A34] dark:hover:border-[#425048] dark:focus:border-emerald-500 dark:focus:ring-emerald-500/20'
  }`;
}
