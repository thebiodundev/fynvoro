const inputBaseClasses =
  'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 transition-all duration-150 focus:outline-none focus:ring-2';

export function getInputClasses(hasError?: boolean): string {
  return `${inputBaseClasses} ${
    hasError
      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15'
      : 'border-stone-200 hover:border-stone-300 focus:border-emerald-600 focus:ring-emerald-600/15'
  }`;
}
