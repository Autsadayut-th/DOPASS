const CATEGORY_BADGE_MAP: Record<string, string> = {
  work: 'bg-blue-100/90 text-blue-800 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
  server: 'bg-emerald-100/90 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  personal: 'bg-purple-100/90 text-purple-800 border-purple-200 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/30',
  finance: 'bg-amber-100/90 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  social: 'bg-pink-100/90 text-pink-800 border-pink-200 dark:bg-pink-500/15 dark:text-pink-300 dark:border-pink-500/30',
  dev: 'bg-cyan-100/90 text-cyan-800 border-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/30',
};

const CATEGORY_SPINE_MAP: Record<string, string> = {
  work: 'border-l-blue-500 dark:border-l-blue-400',
  server: 'border-l-emerald-500 dark:border-l-emerald-400',
  personal: 'border-l-purple-500 dark:border-l-purple-400',
  finance: 'border-l-amber-500 dark:border-l-amber-400',
  social: 'border-l-pink-500 dark:border-l-pink-400',
  dev: 'border-l-cyan-500 dark:border-l-cyan-400',
};

const CATEGORY_ACCENT_BG_MAP: Record<string, string> = {
  work: 'bg-blue-500',
  server: 'bg-emerald-500',
  personal: 'bg-purple-500',
  finance: 'bg-amber-500',
  social: 'bg-pink-500',
  dev: 'bg-cyan-500',
};

export function getCategoryBadgeClass(category: string): string {
  const key = category.trim().toLowerCase();
  return (
    CATEGORY_BADGE_MAP[key] ||
    'bg-stone-200/80 text-stone-700 border-stone-300 dark:bg-slate-700/80 dark:text-slate-300 dark:border-slate-600/60'
  );
}

export function getCategorySpineClass(category: string): string {
  const key = category.trim().toLowerCase();
  return CATEGORY_SPINE_MAP[key] || 'border-l-stone-400 dark:border-l-slate-500';
}

export function getCategoryAccentBgClass(category: string): string {
  const key = category.trim().toLowerCase();
  return CATEGORY_ACCENT_BG_MAP[key] || 'bg-stone-400 dark:bg-slate-500';
}
