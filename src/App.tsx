import React, { useState, useEffect, useMemo } from 'react';
import { Plus, ShieldCheck, HardDriveDownload, KeyRound, Sparkles } from 'lucide-react';
import { DopasEntry } from './types/entry';
import { getEntries, saveEntry, deleteEntry, togglePin, seedDefaultDataIfEmpty } from './services/storage';
import { filterEntries } from './services/filter';
import { SearchBar } from './components/SearchBar';
import { CategoryFilter } from './components/CategoryFilter';
import { EntryCard } from './components/EntryCard';
import { EntryModal } from './components/EntryModal';
import { SopViewerModal } from './components/SopViewerModal';
import { BackupModal } from './components/BackupModal';

export const App: React.FC = () => {
  const [entries, setEntries] = useState<DopasEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Modal states
  const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<DopasEntry | undefined>(undefined);
  const [viewingSopEntry, setViewingSopEntry] = useState<DopasEntry | undefined>(undefined);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);

  // Initialize and load
  useEffect(() => {
    seedDefaultDataIfEmpty();
    setEntries(getEntries());
  }, []);

  const reloadData = () => {
    setEntries(getEntries());
  };

  // Derive unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => {
      if (e.category) set.add(e.category);
    });
    return Array.from(set);
  }, [entries]);

  // Filter entries
  const filteredEntries = useMemo(() => {
    return filterEntries(entries, searchQuery, selectedCategory);
  }, [entries, searchQuery, selectedCategory]);

  const handleSaveEntry = (data: Omit<DopasEntry, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
    saveEntry(data);
    reloadData();
  };

  const handleDeleteEntry = (id: string) => {
    if (window.confirm('คุณต้องการลบรายการนี้ใช่หรือไม่?')) {
      deleteEntry(id);
      reloadData();
    }
  };

  const handleTogglePin = (id: string) => {
    togglePin(id);
    reloadData();
  };

  const handleOpenEdit = (entry: DopasEntry) => {
    setEditingEntry(entry);
    setIsEntryModalOpen(true);
  };

  const handleOpenNew = () => {
    setEditingEntry(undefined);
    setIsEntryModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col max-w-md mx-auto relative pb-24 shadow-2xl">
      {/* Top Mobile App Bar */}
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-4 py-3">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-xl shadow-md shadow-blue-500/20 text-white">
              <KeyRound size={20} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-extrabold text-base tracking-tight text-white">DOPAS</h1>
                <span className="text-[10px] px-1.5 py-0.5 font-bold uppercase tracking-wider rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                  <ShieldCheck size={10} />
                  Offline
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Vault & SOP Runbook</p>
            </div>
          </div>

          {/* Backup Button */}
          <button
            onClick={() => setIsBackupModalOpen(true)}
            className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 active:scale-95 text-xs text-slate-300 rounded-xl border border-slate-700 transition"
            title="สำรอง/กู้คืนข้อมูล"
          >
            <HardDriveDownload size={14} />
            <span>Backup</span>
          </button>
        </div>

        {/* Search Bar */}
        <SearchBar value={searchQuery} onChange={setSearchQuery} />
      </header>

      {/* Main Content Area */}
      <main className="p-4 flex-1 space-y-3">
        {/* Category Pills Bar */}
        <CategoryFilter
          categories={categories}
          selected={selectedCategory}
          onSelect={setSelectedCategory}
        />

        {/* Entries Count Label */}
        <div className="flex items-center justify-between text-xs text-slate-400 px-1 pt-1">
          <span>พบ {filteredEntries.length} รายการ</span>
          {searchQuery && (
            <span className="text-blue-400 truncate max-w-[180px]">
              คำค้น: "{searchQuery}"
            </span>
          )}
        </div>

        {/* List of Entry Cards */}
        {filteredEntries.length === 0 ? (
          <div className="text-center py-12 px-4 space-y-3 border border-dashed border-slate-800 rounded-2xl">
            <div className="inline-flex p-3 bg-slate-800/80 rounded-full text-slate-400">
              <Sparkles size={24} />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-slate-300">ไม่พบรายการข้อมูล</p>
              <p className="text-xs text-slate-500">
                {searchQuery ? 'ลองเปลี่ยนคำค้นหา หรือเปลี่ยนหมวดหมู่' : 'เริ่มต้นเพิ่มรหัสผ่านและวิธีทำงานรายการแรกของคุณ'}
              </p>
            </div>
            {!searchQuery && (
              <button
                onClick={handleOpenNew}
                className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium rounded-xl shadow-lg shadow-blue-500/20 transition active:scale-95"
              >
                <Plus size={14} />
                <span>เพิ่มรายการแรก</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredEntries.map((entry) => (
              <EntryCard
                key={entry.id}
                entry={entry}
                onEdit={handleOpenEdit}
                onDelete={handleDeleteEntry}
                onTogglePin={handleTogglePin}
                onOpenSop={(e) => setViewingSopEntry(e)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Floating Action Button (FAB) */}
      <div className="fixed bottom-6 right-6 sm:static sm:flex sm:justify-end sm:p-4 z-30">
        <button
          onClick={handleOpenNew}
          className="flex items-center justify-center gap-2 p-4 sm:px-5 sm:py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-full shadow-2xl shadow-blue-600/40 active:scale-95 transition"
          aria-label="เพิ่มรายการใหม่"
        >
          <Plus size={22} />
          <span className="hidden sm:inline font-semibold text-sm">เพิ่มรายการใหม่</span>
        </button>
      </div>

      {/* Modals */}
      <EntryModal
        isOpen={isEntryModalOpen}
        entry={editingEntry}
        onSave={handleSaveEntry}
        onClose={() => setIsEntryModalOpen(false)}
      />

      <SopViewerModal
        isOpen={!!viewingSopEntry}
        entry={viewingSopEntry}
        onClose={() => setViewingSopEntry(undefined)}
        onEdit={(entry) => handleOpenEdit(entry)}
      />

      <BackupModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
        onDataRestored={reloadData}
      />
    </div>
  );
};

