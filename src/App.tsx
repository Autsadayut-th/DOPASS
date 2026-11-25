import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  Plus,
  ShieldCheck,
  HardDriveDownload,
  Sparkles,
  Settings,
  Lock,
  ArrowUpDown,
  LayoutList,
  Rows3,
} from 'lucide-react';
import { DopasEntry } from './types/entry';
import { useEntries, SaveEntryInput } from './hooks/useEntries';
import { SortMode } from './services/filter';
import { useAndroidBackButton } from './hooks/useAndroidBackButton';
import { AppSettings, getSettings } from './services/settings';
import { applyScreenshotProtection } from './services/privacy';
import { SearchBar } from './components/vault/SearchBar';
import { CategoryFilter } from './components/vault/CategoryFilter';
import { EntryCard } from './components/vault/EntryCard';
import { PinLockScreen } from './components/vault/PinLockScreen';
import { Toast } from './components/vault/Toast';
import { EntryModal } from './components/modals/EntryModal';
import { SopViewerModal } from './components/modals/SopViewerModal';
import { BackupModal } from './components/modals/BackupModal';
import { ConfirmModal } from './components/modals/ConfirmModal';
import { SettingsModal } from './components/modals/SettingsModal';
import { ReadablePasswordModal } from './components/modals/ReadablePasswordModal';

export const App: React.FC = () => {
  const {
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
  } = useEntries();

  const [settings, setSettings] = useState<AppSettings>(() => getSettings());
  const [isLocked, setIsLocked] = useState<boolean>(() => getSettings().pinEnabled);
  const [isCompactView, setIsCompactView] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Modal states
  const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<DopasEntry | undefined>(undefined);
  const [viewingSopEntry, setViewingSopEntry] = useState<DopasEntry | undefined>(undefined);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [deletingEntry, setDeletingEntry] = useState<DopasEntry | undefined>(undefined);
  const [readablePasswordEntry, setReadablePasswordEntry] = useState<DopasEntry | undefined>(undefined);

  // Sync screenshot protection flag on launch
  useEffect(() => {
    void applyScreenshotProtection(settings.screenshotProtection);
  }, [settings.screenshotProtection]);

  // Re-lock when app goes to background on Android if PIN lock is enabled
  useEffect(() => {
    if (!settings.pinEnabled || !Capacitor.isNativePlatform()) return;

    let cancelled = false;
    let removeListener: (() => Promise<void>) | undefined;

    (async () => {
      try {
        const { App: CapApp } = await import('@capacitor/app');
        const handle = await CapApp.addListener('appStateChange', ({ isActive }) => {
          if (!isActive) {
            setIsLocked(true);
          }
        });
        if (cancelled) {
          await handle.remove();
        } else {
          removeListener = () => handle.remove();
        }
      } catch {
        // Ignore on unsupported runtime
      }
    })();

    return () => {
      cancelled = true;
      if (removeListener) void removeListener();
    };
  }, [settings.pinEnabled]);

  // Close topmost open modal or clear search on Android hardware back button
  useAndroidBackButton(() => {
    if (isLocked) return false;
    if (deletingEntry) {
      setDeletingEntry(undefined);
      return true;
    }
    if (readablePasswordEntry) {
      setReadablePasswordEntry(undefined);
      return true;
    }
    if (isSettingsModalOpen) {
      setIsSettingsModalOpen(false);
      return true;
    }
    if (isBackupModalOpen) {
      setIsBackupModalOpen(false);
      return true;
    }
    if (isEntryModalOpen) {
      setIsEntryModalOpen(false);
      return true;
    }
    if (viewingSopEntry) {
      setViewingSopEntry(undefined);
      return true;
    }
    if (searchQuery) {
      setSearchQuery('');
      return true;
    }
    return false;
  });

  const handleSaveWithToast = (data: SaveEntryInput) => {
    saveEntry(data);
    showToast(data.id ? 'บันทึกการแก้ไขเรียบร้อยแล้ว' : 'เพิ่มรายการใหม่เรียบร้อยแล้ว');
  };

  const handleTogglePinWithToast = (id: string) => {
    const target = entries.find((e) => e.id === id);
    togglePin(id);
    if (target) {
      showToast(target.isPinned ? 'ยกเลิกการปักหมุดแล้ว' : 'ปักหมุดไว้ด้านบนสุดแล้ว');
    }
  };

  const handleRequestDelete = (id: string) => {
    const target = entries.find((e) => e.id === id);
    if (target) {
      setDeletingEntry(target);
    }
  };

  const handleConfirmDelete = () => {
    if (!deletingEntry) return;
    deleteEntry(deletingEntry.id);
    setDeletingEntry(undefined);
    showToast('ลบรายการเรียบร้อยแล้ว');
  };

  const handleOpenEdit = (entry: DopasEntry) => {
    setEditingEntry(entry);
    setIsEntryModalOpen(true);
  };

  const handleOpenNew = () => {
    setEditingEntry(undefined);
    setIsEntryModalOpen(true);
  };

  const handleUpdateSopNotes = (entry: DopasEntry, nextNotes: string) => {
    saveEntry({
      id: entry.id,
      title: entry.title,
      category: entry.category,
      url: entry.url,
      username: entry.username,
      password: entry.password,
      notes: nextNotes,
      isPinned: entry.isPinned,
    });
    setViewingSopEntry({ ...entry, notes: nextNotes, updatedAt: Date.now() });
  };

  if (isLocked && settings.pinEnabled) {
    return <PinLockScreen onUnlock={() => setIsLocked(false)} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col max-w-md mx-auto relative pb-safe shadow-2xl">
      {/* Top Mobile App Bar */}
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-4 pt-safe pb-3">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <img
              src="/icon-512.png"
              alt="DOPAS Logo"
              className="w-9 h-9 rounded-xl shadow-md shadow-blue-500/20 border border-slate-700/60 object-cover flex-shrink-0"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-extrabold text-base tracking-tight text-white">DOPAS</h1>
                <span className="text-[10px] px-1.5 py-0.5 font-mono font-semibold rounded-md bg-slate-800 text-slate-300 border border-slate-700/80">
                  v1.1.0
                </span>
                <span className="text-[10px] px-1.5 py-0.5 font-bold uppercase tracking-wider rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                  <ShieldCheck size={10} />
                  Offline
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Vault & SOP Runbook</p>
            </div>
          </div>

          {/* Top Bar Actions */}
          <div className="flex items-center gap-1.5">
            {settings.pinEnabled && (
              <button
                onClick={() => setIsLocked(true)}
                className="p-2 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-300 rounded-xl border border-slate-700 transition"
                title="ล็อกแอปทันที"
                aria-label="ล็อกแอปทันที"
              >
                <Lock size={14} />
              </button>
            )}
            <button
              onClick={() => setIsSettingsModalOpen(true)}
              className="p-2 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-300 rounded-xl border border-slate-700 transition"
              title="ตั้งค่าความปลอดภัย"
              aria-label="ตั้งค่าความปลอดภัย"
            >
              <Settings size={14} />
            </button>
            <button
              onClick={() => setIsBackupModalOpen(true)}
              className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 active:scale-95 text-xs text-slate-300 rounded-xl border border-slate-700 transition"
              title="สำรอง/กู้คืนข้อมูล"
            >
              <HardDriveDownload size={14} />
              <span>Backup</span>
            </button>
          </div>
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

        {/* Entries Count & Sort Controls */}
        <div className="flex items-center justify-between gap-2 text-xs text-slate-400 px-1 pt-1">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex-shrink-0">พบ {filteredEntries.length} รายการ</span>
            {searchQuery && (
              <span className="text-blue-400 truncate max-w-[130px]">
                คำค้น: "{searchQuery}"
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => setIsCompactView((v) => !v)}
              className={`p-1.5 rounded-lg border transition active:scale-95 ${
                isCompactView
                  ? 'bg-blue-600/20 border-blue-500/40 text-blue-300'
                  : 'bg-slate-900 border-slate-700/80 text-slate-300 hover:bg-slate-800'
              }`}
              title={isCompactView ? 'สลับเป็นมุมมองเต็ม' : 'สลับเป็นมุมมองย่อ (Compact)'}
              aria-label={isCompactView ? 'สลับเป็นมุมมองเต็ม' : 'สลับเป็นมุมมองย่อ'}
            >
              {isCompactView ? <Rows3 size={14} /> : <LayoutList size={14} />}
            </button>
            <label className="flex items-center gap-1 text-[11px] text-slate-400">
              <ArrowUpDown size={12} />
              <select
                aria-label="เรียงลำดับรายการ"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortMode)}
                className="bg-slate-900 border border-slate-700/80 rounded-lg px-2 py-1 text-[11px] text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="updated">แก้ไขล่าสุด</option>
                <option value="title">ชื่อ (ก-ฮ / A-Z)</option>
                <option value="created">สร้างล่าสุด</option>
              </select>
            </label>
          </div>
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
          <div className={isCompactView ? 'space-y-2' : 'space-y-3'}>
            {filteredEntries.map((entry) => (
              <EntryCard
                key={entry.id}
                entry={entry}
                compact={isCompactView}
                showCopyButtons={settings.showCopyButtons}
                onEdit={handleOpenEdit}
                onDelete={handleRequestDelete}
                onTogglePin={handleTogglePinWithToast}
                onOpenSop={(e) => setViewingSopEntry(e)}
                onExpandPassword={(e) => setReadablePasswordEntry(e)}
                onCopied={(label) => showToast(`คัดลอก${label}แล้ว`)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Floating Action Button (FAB) */}
      <div className="fixed bottom-safe-fab right-5 sm:static sm:flex sm:justify-end sm:p-4 z-30">
        <button
          onClick={handleOpenNew}
          className="flex items-center justify-center gap-2 p-3.5 sm:px-5 sm:py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-full shadow-2xl shadow-blue-600/40 active:scale-95 transition"
          aria-label="เพิ่มรายการใหม่"
        >
          <Plus size={20} />
          <span className="hidden sm:inline font-semibold text-sm">เพิ่มรายการใหม่</span>
        </button>
      </div>

      {/* Global Toast Feedback */}
      <Toast message={toastMsg} />

      {/* Modals */}
      <EntryModal
        isOpen={isEntryModalOpen}
        entry={editingEntry}
        existingCategories={categories}
        onSave={handleSaveWithToast}
        onClose={() => setIsEntryModalOpen(false)}
      />

      <SopViewerModal
        isOpen={!!viewingSopEntry}
        entry={viewingSopEntry}
        onClose={() => setViewingSopEntry(undefined)}
        onEdit={(entry) => handleOpenEdit(entry)}
        onUpdateNotes={handleUpdateSopNotes}
      />

      <BackupModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
        onDataRestored={reloadData}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        settings={settings}
        onSettingsChange={setSettings}
        onClose={() => setIsSettingsModalOpen(false)}
      />

      <ReadablePasswordModal
        isOpen={!!readablePasswordEntry}
        entry={readablePasswordEntry}
        onClose={() => setReadablePasswordEntry(undefined)}
      />

      <ConfirmModal
        isOpen={!!deletingEntry}
        title="ยืนยันการลบข้อมูล"
        message={`คุณต้องการลบรายการ "${deletingEntry?.title ?? ''}" ใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้`}
        confirmLabel="ลบรายการ"
        cancelLabel="ยกเลิก"
        danger
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingEntry(undefined)}
      />
    </div>
  );
};

