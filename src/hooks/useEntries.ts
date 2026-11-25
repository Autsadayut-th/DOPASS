import { useState, useEffect, useMemo, useCallback } from 'react';
import { DopasEntry } from '../types/entry';
import {
  getEntries,
  saveEntry as persistEntry,
  deleteEntry as removeEntry,
  togglePin as flipPin,
} from '../services/storage';
import { filterEntries } from '../services/filter';

export type SaveEntryInput = Omit<DopasEntry, 'id' | 'createdAt' | 'updatedAt'> & { id?: string };

export function useEntries() {
  const [entries, setEntries] = useState<DopasEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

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

  const filteredEntries = useMemo(() => {
    return filterEntries(entries, searchQuery, selectedCategory);
  }, [entries, searchQuery, selectedCategory]);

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
    saveEntry,
    deleteEntry,
    togglePin,
    reloadData,
  };
}
