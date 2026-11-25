const CATEGORY_STYLE_MAP: Record<string, string> = {
  work: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  server: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  personal: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  finance: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  social: 'bg-pink-500/15 text-pink-300 border-pink-500/30',
  dev: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
};

export function getCategoryBadgeClass(category: string): string {
  const key = category.trim().toLowerCase();
  return CATEGORY_STYLE_MAP[key] || 'bg-slate-700/80 text-slate-300 border-slate-600/60';
}
