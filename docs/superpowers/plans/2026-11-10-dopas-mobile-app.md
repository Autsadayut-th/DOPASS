# DOPAS Mobile App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build DOPAS as an offline-first Android mobile application using React, TypeScript, Tailwind CSS, and Capacitor (with an Android Java native shell) for instant credential lookup and SOP runbook reference.

**Architecture:** The mobile UI is built with React and Tailwind CSS with a mobile-first responsive design. All data persists directly on-device in LocalStorage/Preferences for instant 0ms startup without internet. The frontend is bundled and synchronized into a native Android Java project using Capacitor, enabling native clipboard copying, haptic feedback, and APK compilation.

**Tech Stack:** React 19, TypeScript, Vite, Tailwind CSS, Lucide React, Vitest, @capacitor/core, @capacitor/cli, @capacitor/android, @capacitor/clipboard, @capacitor/haptics.

**Spec:** `docs/superpowers/specs/2026-11-10-dopas-offline-vault-design.md`

## Global Constraints

- **Platform:** Android Mobile App (compiled via Capacitor with Android Java shell).
- **Offline Capability:** 100% offline; zero network calls required for any feature.
- **Zero-Friction Access:** No master password or lock screen; instant 0ms access to data.
- **Data Model:** Each `DopasEntry` has `id`, `title`, `category`, `url`, `username`, `password`, `notes`, `isPinned`, `createdAt`, `updatedAt`.
- **Data Portability:** Full JSON backup export and import.

## Review Focus

1. **Malformed JSON Import:** Importing an invalid, non-array, or corrupted JSON file must be rejected gracefully with an error message without corrupting existing records.
2. **Missing Optional Fields:** Entries with missing or empty `url`, `notes`, or `category` must render properly without UI errors or broken layout.
3. **Clipboard Fallback:** If native Capacitor clipboard is unavailable (e.g. running in standard browser during dev), the app must gracefully fall back to `navigator.clipboard`.
4. **Search Resilience:** Case-insensitive search on title, username, category, and SOP notes must handle special regex characters and whitespace safely.
5. **Mobile Viewport Overflow:** Long passwords and lengthy SOP markdown content must wrap properly and not cause horizontal overflow on small phone screens.

---

### Task 1: Project Scaffolding & Core Storage Layer

**Files:**
- Create: `package.json`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `tailwind.config.js`
- Create: `src/types/entry.ts`
- Create: `src/services/storage.ts`
- Test: `tests/storage.test.ts`

**Interfaces:**
- Produces:
  - `DopasEntry` interface in `src/types/entry.ts`
  - `getEntries(): DopasEntry[]`
  - `saveEntry(entry: Omit<DopasEntry, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): DopasEntry`
  - `deleteEntry(id: string): void`
  - `togglePin(id: string): DopasEntry | null`
  - `seedDefaultDataIfEmpty(): void`

- [ ] **Step 1: Write failing tests for storage service**

Create `tests/storage.test.ts` testing CRUD operations on `localStorage`:
```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { getEntries, saveEntry, deleteEntry, togglePin, seedDefaultDataIfEmpty } from '../src/services/storage';

describe('Storage Service', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('seeds default data when empty', () => {
    seedDefaultDataIfEmpty();
    const entries = getEntries();
    expect(entries.length).toBeGreaterThan(0);
  });

  it('creates and retrieves entries', () => {
    const created = saveEntry({
      title: 'VPN Office',
      category: 'Work',
      username: 'admin',
      password: 'secretPassword123',
      notes: 'Connect to vpn.office.com',
      isPinned: false
    });
    expect(created.id).toBeDefined();
    expect(getEntries()).toContainEqual(created);
  });

  it('updates an existing entry', () => {
    const created = saveEntry({
      title: 'Database',
      category: 'Server',
      username: 'root',
      password: 'oldPassword',
      notes: 'port 5432',
      isPinned: false
    });
    const updated = saveEntry({
      id: created.id,
      title: 'Database Prod',
      category: 'Server',
      username: 'root',
      password: 'newPassword',
      notes: 'port 5432 updated',
      isPinned: true
    });
    expect(updated.title).toBe('Database Prod');
    expect(updated.password).toBe('newPassword');
    expect(updated.isPinned).toBe(true);
  });

  it('deletes an entry', () => {
    const created = saveEntry({
      title: 'Temp',
      category: 'General',
      username: 'u',
      password: 'p',
      notes: '',
      isPinned: false
    });
    deleteEntry(created.id);
    expect(getEntries().find(e => e.id === created.id)).toBeUndefined();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL (modules not found / not scaffolded).

- [ ] **Step 3: Scaffold Vite React TypeScript project and implement storage layer**

Install dependencies (`react`, `react-dom`, `lucide-react`, `tailwindcss`, `vitest`), define `DopasEntry` in `src/types/entry.ts`, and implement `src/services/storage.ts` using `localStorage` with JSON serialization.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS (all storage tests pass).

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: setup project scaffolding and local storage service"
```

---

### Task 2: Credential Action Box & Clipboard Service

**Files:**
- Create: `src/services/clipboard.ts`
- Create: `src/components/CredentialBox.tsx`
- Test: `tests/clipboard.test.ts`
- Test: `tests/CredentialBox.test.tsx`

**Interfaces:**
- Consumes:
  - `DopasEntry` from `src/types/entry.ts`
- Produces:
  - `copyToClipboard(text: string): Promise<boolean>`
  - `<CredentialBox username={string} password={string} url?: string />`

- [ ] **Step 1: Write failing tests for clipboard and CredentialBox**

Test that `copyToClipboard` calls clipboard API and provides feedback; test that `CredentialBox` displays masked password by default (`••••••••`), toggles to plaintext on reveal button click, and triggers copy action.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/CredentialBox.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `src/services/clipboard.ts` and `src/components/CredentialBox.tsx`**

Implement clipboard helper with fallback to `navigator.clipboard`, and create `CredentialBox` component with eye icon for reveal/hide, copy icon with 1.5s "Copied!" badge, and clickable URL link.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/CredentialBox.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/services/clipboard.ts src/components/CredentialBox.tsx tests/
git commit -m "feat: implement credential box with reveal and copy actions"
```

---

### Task 3: Search, Category Filter, and Entry Card List

**Files:**
- Create: `src/components/SearchBar.tsx`
- Create: `src/components/CategoryFilter.tsx`
- Create: `src/components/EntryCard.tsx`
- Create: `src/services/filter.ts`
- Test: `tests/filter.test.ts`

**Interfaces:**
- Consumes:
  - `DopasEntry` from `src/types/entry.ts`
  - `CredentialBox` from `src/components/CredentialBox.tsx`
- Produces:
  - `filterEntries(entries: DopasEntry[], query: string, category: string): DopasEntry[]`
  - `<SearchBar value={string} onChange={(q: string) => void} />`
  - `<CategoryFilter categories={string[]} selected={string} onSelect={(c: string) => void} />`
  - `<EntryCard entry={DopasEntry} onEdit={...} onDelete={...} onTogglePin={...} onOpenSop={...} />`

- [ ] **Step 1: Write failing test for filter logic**

Create `tests/filter.test.ts` verifying:
- Case-insensitive search on title, username, category, and SOP notes.
- Filtering by specific category or "All" or "📌 Pinned".
- Safe handling of regex symbols in search query (e.g., `*`, `(`, `[`).

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/filter.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement filter logic and list UI components**

Implement `filterEntries` in `src/services/filter.ts`, and build `SearchBar`, `CategoryFilter` (horizontal pill scroll bar), and thumb-friendly `EntryCard` displaying pin status, title, credential box, and SOP teaser with tap-to-expand.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/filter.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/ src/services/filter.ts tests/filter.test.ts
git commit -m "feat: implement search, category filtering, and entry card list"
```

---

### Task 4: Entry Creator & SOP Fullsheet Modal

**Files:**
- Create: `src/components/EntryModal.tsx`
- Create: `src/components/SopViewerModal.tsx`
- Modify: `src/App.tsx`
- Test: `tests/EntryModal.test.tsx`

**Interfaces:**
- Consumes:
  - `saveEntry`, `deleteEntry` from `src/services/storage.ts`
  - `DopasEntry` from `src/types/entry.ts`
- Produces:
  - `<EntryModal isOpen={boolean} entry?: DopasEntry onSave={(data) => void} onClose={() => void} />`
  - `<SopViewerModal isOpen={boolean} entry?: DopasEntry onClose={() => void} onEdit={() => void} />`

- [ ] **Step 1: Write failing test for EntryModal**

Test form validation: title and username or password required; test that saving emits populated `DopasEntry`; test that notes field handles multiline text/markdown.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/EntryModal.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement EntryModal and SopViewerModal**

Build mobile-optimized modal dialogs with smooth transitions, large touch targets, multiline SOP text area, category selector, and delete confirmation dialog.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/EntryModal.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/EntryModal.tsx src/components/SopViewerModal.tsx src/App.tsx tests/
git commit -m "feat: implement entry creator and SOP viewer modal"
```

---

### Task 5: Data Backup & Restore (JSON Export / Import)

**Files:**
- Create: `src/services/backup.ts`
- Create: `src/components/BackupModal.tsx`
- Modify: `src/App.tsx`
- Test: `tests/backup.test.ts`

**Interfaces:**
- Consumes:
  - `getEntries`, `saveEntry` from `src/services/storage.ts`
- Produces:
  - `exportBackupJson(): string`
  - `importBackupJson(jsonString: string): { success: boolean; count: number; error?: string }`
  - `<BackupModal isOpen={boolean} onClose={() => void} onDataRestored={() => void} />`

- [ ] **Step 1: Write failing tests for backup service**

Create `tests/backup.test.ts` verifying:
- Valid export produces JSON string with schema version and array of entries.
- Valid import restores/merges entries without crashing.
- Invalid or corrupted JSON returns `{ success: false, error: '...' }` without breaking existing data.
- Handles duplicate IDs by updating latest `updatedAt`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/backup.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement backup service and UI modal**

Implement `src/services/backup.ts` with file download triggering (`dopas-backup-YYYY-MM-DD.json`) and file input reader; build `BackupModal` with simple one-click "Download Backup" and "Restore Backup File".

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/backup.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/services/backup.ts src/components/BackupModal.tsx tests/backup.test.ts
git commit -m "feat: implement JSON backup export and import with validation"
```

---

### Task 6: Capacitor Android Native Shell Integration

**Files:**
- Create: `capacitor.config.ts`
- Create: `android/app/src/main/java/.../MainActivity.java` (generated by Capacitor)
- Modify: `package.json` (build scripts)

**Interfaces:**
- Consumes:
  - Web production bundle in `dist/`
- Produces:
  - Native Android project in `android/` directory containing `MainActivity.java` and Gradle build scripts.

- [ ] **Step 1: Install Capacitor CLI and Android platform dependencies**

Run:
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/clipboard @capacitor/haptics
```

- [ ] **Step 2: Configure capacitor.config.ts**

Create `capacitor.config.ts` with appId `com.dopas.app`, appName `DOPAS`, and webDir `dist`.

- [ ] **Step 3: Build web distribution and initialize Android platform**

Run:
```bash
npm run build
npx cap add android
```
Expected: `android/` directory created with `MainActivity.java` and Android Gradle files.

- [ ] **Step 4: Verify Capacitor sync and project readiness**

Run:
```bash
npx cap sync android
```
Expected: Web assets copied into `android/app/src/main/assets/public/` and plugins registered.

- [ ] **Step 5: Commit**

```bash
git add capacitor.config.ts package.json package-lock.json android/
git commit -m "feat: initialize Capacitor Android native Java project"
```
