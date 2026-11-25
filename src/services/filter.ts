import { DopasEntry } from '../types/entry';

export type SortMode = 'updated' | 'title' | 'created';

export function filterEntries(
  entries: DopasEntry[],
  searchQuery: string,
  category: string,
  sortBy: SortMode = 'updated'
): DopasEntry[] {
  const q = searchQuery.trim().toLowerCase();

  return entries
    .filter((entry) => {
      // 1. Category Filter
      if (category === 'Pinned') {
        if (!entry.isPinned) return false;
      } else if (category && category !== 'All') {
        if (entry.category?.toLowerCase() !== category.toLowerCase()) return false;
      }

      // 2. Search Query Filter
      if (!q) return true;

      const matchTitle = entry.title?.toLowerCase().includes(q) ?? false;
      const matchUsername = entry.username?.toLowerCase().includes(q) ?? false;
      const matchCategory = entry.category?.toLowerCase().includes(q) ?? false;
      const matchNotes = entry.notes?.toLowerCase().includes(q) ?? false;
      const matchUrl = entry.url?.toLowerCase().includes(q) ?? false;

      return matchTitle || matchUsername || matchCategory || matchNotes || matchUrl;
    })
    .sort((a, b) => {
      // Always keep pinned entries on top
      const pinDiff = Number(b.isPinned) - Number(a.isPinned);
      if (pinDiff !== 0) return pinDiff;

      if (sortBy === 'title') {
        return a.title.localeCompare(b.title, 'th', { sensitivity: 'base' });
      }
      if (sortBy === 'created') {
        return b.createdAt - a.createdAt;
      }
      return b.updatedAt - a.updatedAt;
    });
}
