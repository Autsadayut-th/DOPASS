import { useState, useEffect, useMemo, useCallback } from 'react';
import { DopasEntry } from '../types/entry';
import {
  getEntries,
  saveEntry as persistEntry,
  deleteEntry as removeEntry,
  togglePin as flipPin,
} from '../services/storage';
import { filterEntries, SortMode } from '../services/filter';

export type SaveEntryInput = Omit<DopasEntry, 'id' | 'createdAt' | 'updatedAt'> & { id?: string };

export function useEntries() {
  const [entries, setEntries] = useState<DopasEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState<SortMode>('updated');

  const reloadData = useCallback(() => {
    setEntries(getEntries());
  }, []);

  useEffect(() => {
    reloadData();
  }, [reloadData]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => {
      if (e.category) set.add(e.category);
    });
    return Array.from(set);
  }, [entries]);

  // Reset to 'All' if the active custom category disappears after delete or category edit
  useEffect(() => {
    if (selectedCategory === 'All' || selectedCategory === 'Pinned') return;
    const stillExists = categories.some(
      (c) => c.toLowerCase() === selectedCategory.toLowerCase()
    );
    if (!stillExists) {
      setSelectedCategory('All');
    }
  }, [categories, selectedCategory]);

  const filteredEntries = useMemo(() => {
    return filterEntries(entries, searchQuery, selectedCategory, sortBy);
  }, [entries, searchQuery, selectedCategory, sortBy]);

  const saveEntry = useCallback(
    (data: SaveEntryInput) => {
      persistEntry(data);
      reloadData();
    },
    [reloadData]
  );

  const deleteEntry = useCallback(
    (id: string) => {
      removeEntry(id);
      reloadData();
    },
    [reloadData]
  );

  const togglePin = useCallback(
    (id: string) => {
      flipPin(id);
      reloadData();
    },
    [reloadData]
  );

  return {
    entries,
    filteredEntries,
    categories,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    sortBy,
    setSortBy,
    saveEntry,
    deleteEntry,
    togglePin,
    reloadData,
  };
}
