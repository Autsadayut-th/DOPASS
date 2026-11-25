import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  Plus,
  HardDriveDownload,
  Sparkles,
  Settings,
  Lock,
  ArrowUpDown,
  LayoutList,
  Rows3,
  Moon,
  Sun,
} from 'lucide-react';
import { DopasEntry } from './types/entry';
import { useEntries, SaveEntryInput } from './hooks/useEntries';
import { SortMode } from './services/filter';
import { useAndroidBackButton } from './hooks/useAndroidBackButton';
import { AppSettings, getSettings, saveSettings } from './services/settings';
import { applyScreenshotProtection } from './services/privacy';
import { applyAppTheme } from './services/theme';
import { SearchBar } from './components/vault/SearchBar';
import { CategoryFilter } from './components/vault/CategoryFilter';
import { EntryCard } from './components/vault/EntryCard';
import { PinLockScreen } from './components/vault/PinLockScreen';
import { Toast } from './components/vault/Toast';
import { EntryModal } from './components/modals/EntryModal';
import { EntryDetailModal } from './components/modals/EntryDetailModal';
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
  const [isDetailedView, setIsDetailedView] = useState<boolean>(false);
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
  const [viewingDetailEntryId, setViewingDetailEntryId] = useState<string | null>(null);
  const [viewingSopEntry, setViewingSopEntry] = useState<DopasEntry | undefined>(undefined);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [deletingEntry, setDeletingEntry] = useState<DopasEntry | undefined>(undefined);
  const [readablePasswordEntry, setReadablePasswordEntry] = useState<DopasEntry | undefined>(undefined);

  const viewingDetailEntry = viewingDetailEntryId
    ? entries.find((e) => e.id === viewingDetailEntryId)
    : undefined;

  // Sync app theme & Android status bar style on launch and change
  useEffect(() => {
    void applyAppTheme(settings.theme);
  }, [settings.theme]);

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
    if (viewingDetailEntryId) {
      setViewingDetailEntryId(null);
      return true;
    }
    if (searchQuery) {
      setSearchQuery('');
      return true;
    }
    return false;
  });

  const handleToggleTheme = () => {
    const nextTheme = settings.theme === 'dark' ? 'paper' : 'dark';
    const updated = saveSettings({ theme: nextTheme });
    setSettings(updated);
    showToast(nextTheme === 'dark' ? 'สลับเป็นโหมดสมุดดาร์กแล้ว' : 'สลับเป็นโหมดสมุดกระดาษครีมแล้ว');
  };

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
    if (viewingDetailEntryId === deletingEntry.id) {
      setViewingDetailEntryId(null);
    }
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
    if (viewingSopEntry?.id === entry.id) {
      setViewingSopEntry({ ...entry, notes: nextNotes, updatedAt: Date.now() });
    }
  };

  if (isLocked && settings.pinEnabled) {
    return <PinLockScreen onUnlock={() => setIsLocked(false)} />;
  }

  return (
    <div className="min-h-screen notebook-bg text-stone-800 dark:text-slate-100 flex flex-col max-w-md mx-auto relative pb-safe shadow-xl">
      {/* Slim Sticky Notebook Header (Option A: No Bottom Bar) */}
      <header className="sticky top-0 z-40 bg-[#F7F2E7]/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-[#E5DAC6] dark:border-slate-800 px-3.5 pt-safe pb-2.5">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <img
              src="/icon-512.png"
              alt="DOPAS Logo"
              className="w-8 h-8 rounded-xl shadow-sm border border-[#DFD5C3] dark:border-slate-700/60 object-cover flex-shrink-0"
            />
            <div className="flex items-center gap-1.5 min-w-0">
              <h1 className="font-extrabold text-[15px] tracking-tight text-stone-900 dark:text-white">
                DOPAS
              </h1>
              <span className="text-[10px] px-1.5 py-0.5 font-mono font-semibold rounded-md bg-[#EFE7D8] dark:bg-slate-800 text-stone-600 dark:text-slate-300 border border-[#DFD5C3] dark:border-slate-700 flex-shrink-0">
                v1.2.0
              </span>
              <span className="inline-flex items-center gap-1 text-[9px] px-1.5 py-0.5 font-bold uppercase tracking-wider rounded-full bg-emerald-500/15 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 dark:border-emerald-500/20 flex-shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Offline
              </span>
            </div>
          </div>

          {/* Compact Icon-Only Header Actions */}
          <div className="flex items-center gap-1 flex-shrink-0">
            {settings.pinEnabled && (
              <button
                type="button"
                onClick={() => setIsLocked(true)}
                className="w-8 h-8 flex items-center justify-center bg-[#FFFDF8] hover:bg-[#EFE7D8] dark:bg-slate-800 dark:hover:bg-slate-700 active:scale-95 text-stone-600 dark:text-slate-300 rounded-xl border border-[#DFD5C3] dark:border-slate-700 transition"
                title="ล็อกแอปทันที"
                aria-label="ล็อกแอปทันที"
              >
                <Lock size={14} />
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleTheme}
              className="w-8 h-8 flex items-center justify-center bg-[#FFFDF8] hover:bg-[#EFE7D8] dark:bg-slate-800 dark:hover:bg-slate-700 active:scale-95 text-stone-600 dark:text-amber-300 rounded-xl border border-[#DFD5C3] dark:border-slate-700 transition"
              title={settings.theme === 'dark' ? 'สลับเป็นสมุดกระดาษครีม' : 'สลับเป็นสมุดดาร์ก'}
              aria-label="สลับธีมสมุดจด"
            >
              {settings.theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <button
              type="button"
              onClick={() => setIsBackupModalOpen(true)}
              className="w-8 h-8 flex items-center justify-center bg-[#FFFDF8] hover:bg-[#EFE7D8] dark:bg-slate-800 dark:hover:bg-slate-700 active:scale-95 text-stone-600 dark:text-slate-300 rounded-xl border border-[#DFD5C3] dark:border-slate-700 transition"
              title="สำรอง/กู้คืนข้อมูล"
              aria-label="สำรองและกู้คืนข้อมูล"
            >
              <HardDriveDownload size={15} />
            </button>
            <button
              type="button"
              onClick={() => setIsSettingsModalOpen(true)}
              className="w-8 h-8 flex items-center justify-center bg-[#FFFDF8] hover:bg-[#EFE7D8] dark:bg-slate-800 dark:hover:bg-slate-700 active:scale-95 text-stone-600 dark:text-slate-300 rounded-xl border border-[#DFD5C3] dark:border-slate-700 transition"
              title="ตั้งค่าความปลอดภัย"
              aria-label="ตั้งค่าความปลอดภัย"
            >
              <Settings size={15} />
            </button>
          </div>
        </div>

        {/* Search Input */}
        <SearchBar value={searchQuery} onChange={setSearchQuery} />

        {/* Category & Pin Filter Pills */}
        <div className="pt-2">
          <CategoryFilter
            categories={categories}
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />
        </div>
      </header>

      {/* Main Content Area (Full Vertical Space) */}
      <main className="px-3.5 pt-2.5 pb-4 flex-1 space-y-2.5">
        {/* Entries Count & Sort Controls */}
        <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-slate-400 px-1">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex-shrink-0 font-medium">พบ {filteredEntries.length} รายการ</span>
            {searchQuery && (
              <span className="text-blue-600 dark:text-blue-400 truncate max-w-[130px]">
                คำค้น: "{searchQuery}"
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => setIsDetailedView((v) => !v)}
              className={`p-1.5 rounded-lg border transition active:scale-95 ${
                isDetailedView
                  ? 'bg-blue-600/15 border-blue-500/40 text-blue-700 dark:text-blue-300'
                  : 'bg-[#FFFDF8] dark:bg-slate-900 border-[#DFD5C3] dark:border-slate-700/80 text-stone-600 dark:text-slate-300 hover:bg-[#EFE7D8] dark:hover:bg-slate-800'
              }`}
              title={isDetailedView ? 'สลับเป็นมุมมองสมุดย่อ (Clean)' : 'สลับเป็นมุมมองการ์ดเต็ม'}
              aria-label={isDetailedView ? 'สลับเป็นมุมมองสมุดย่อ' : 'สลับเป็นมุมมองการ์ดเต็ม'}
            >
              {isDetailedView ? <Rows3 size={14} /> : <LayoutList size={14} />}
            </button>
            <label className="flex items-center gap-1 text-[11px] text-stone-500 dark:text-slate-400">
              <ArrowUpDown size={12} />
              <select
                aria-label="เรียงลำดับรายการ"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortMode)}
                className="bg-[#FFFDF8] dark:bg-slate-900 border border-[#DFD5C3] dark:border-slate-700/80 rounded-lg px-2 py-1 text-[11px] text-stone-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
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
          <div className="text-center py-12 px-4 space-y-3 bg-[#FFFDF8]/80 dark:bg-slate-900/50 border border-dashed border-[#D8CBB4] dark:border-slate-800 rounded-2xl">
            <div className="inline-flex p-3 bg-[#EFE7D8] dark:bg-slate-800/80 rounded-full text-stone-500 dark:text-slate-400">
              <Sparkles size={24} />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-stone-700 dark:text-slate-300">
                ยังไม่มีบันทึกในหน้านี้
              </p>
              <p className="text-xs text-stone-500 dark:text-slate-500">
                {searchQuery
                  ? 'ลองเปลี่ยนคำค้นหา หรือเปลี่ยนหมวดหมู่'
                  : 'เริ่มต้นจดรหัสผ่านและวิธีทำงานรายการแรกของคุณ'}
              </p>
            </div>
            {!searchQuery && (
              <button
                onClick={handleOpenNew}
                className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium rounded-xl shadow-lg shadow-blue-500/20 transition active:scale-95"
              >
                <Plus size={14} />
                <span>เพิ่มบันทึกแรก</span>
              </button>
            )}
          </div>
        ) : (
          <div className={isDetailedView ? 'space-y-3' : 'space-y-2'}>
            {filteredEntries.map((entry) => (
              <EntryCard
                key={entry.id}
                entry={entry}
                detailed={isDetailedView}
                highlightQuery={searchQuery}
                showCopyButtons={settings.showCopyButtons}
                onOpenDetail={(e) => setViewingDetailEntryId(e.id)}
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

      {/* Clean Extended FAB (+ จดใหม่) anchored inside max-w-md container */}
      <div className="fixed bottom-safe-fab left-1/2 -translate-x-1/2 w-full max-w-md px-4 flex justify-end pointer-events-none z-30">
        <button
          type="button"
          onClick={handleOpenNew}
          className="pointer-events-auto flex items-center justify-center gap-1.5 h-12 px-4 bg-gradient-to-tr from-blue-600 to-indigo-500 hover:from-blue-500 hover:to-indigo-400 text-white rounded-2xl shadow-xl shadow-blue-600/35 active:scale-95 transition"
          aria-label="เพิ่มรายการใหม่"
        >
          <Plus size={18} strokeWidth={2.5} />
          <span className="font-semibold text-xs tracking-wide">จดใหม่</span>
        </button>
      </div>

      {/* Global Toast Feedback */}
      <Toast message={toastMsg} />

      {/* Unified Detail Sheet (Option A) */}
      <EntryDetailModal
        isOpen={!!viewingDetailEntry}
        entry={viewingDetailEntry}
        showCopyButtons={settings.showCopyButtons}
        onClose={() => setViewingDetailEntryId(null)}
        onEdit={handleOpenEdit}
        onDelete={handleRequestDelete}
        onTogglePin={handleTogglePinWithToast}
        onExpandPassword={(e) => setReadablePasswordEntry(e)}
        onUpdateNotes={handleUpdateSopNotes}
        onCopied={(label) => showToast(`คัดลอก${label}แล้ว`)}
        onNotify={showToast}
      />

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
