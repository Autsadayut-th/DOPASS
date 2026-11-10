import { DopasEntry } from '../types/entry';

const STORAGE_KEY = 'dopas_entries_v1';

export function getEntries(): DopasEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Failed to parse dopas entries from localStorage:', err);
    return [];
  }
}

export function saveEntry(
  entry: Omit<DopasEntry, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
): DopasEntry {
  const entries = getEntries();
  const now = Date.now();

  if (entry.id) {
    const existingIndex = entries.findIndex((e) => e.id === entry.id);
    if (existingIndex >= 0) {
      const updated: DopasEntry = {
        ...entries[existingIndex],
        ...entry,
        id: entry.id,
        updatedAt: now,
      };
      entries[existingIndex] = updated;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
      return updated;
    }
  }

  const newEntry: DopasEntry = {
    ...entry,
    id: entry.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'id_' + Math.random().toString(36).substring(2) + '_' + now),
    createdAt: now,
    updatedAt: now,
  };

  entries.unshift(newEntry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  return newEntry;
}

export function deleteEntry(id: string): void {
  const entries = getEntries();
  const filtered = entries.filter((e) => e.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

export function togglePin(id: string): DopasEntry | null {
  const entries = getEntries();
  const index = entries.findIndex((e) => e.id === id);
  if (index === -1) return null;

  entries[index].isPinned = !entries[index].isPinned;
  entries[index].updatedAt = Date.now();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  return entries[index];
}

export function seedDefaultDataIfEmpty(): void {
  const current = getEntries();
  if (current.length > 0) return;

  const defaultEntries: Omit<DopasEntry, 'id' | 'createdAt' | 'updatedAt'>[] = [
    {
      title: 'สำนักงาน / VPN บริษัท',
      category: 'Work',
      url: 'https://vpn.company.internal',
      username: 'somchai.p',
      password: 'VpnPass#2026@Secure',
      notes: 'ขั้นตอนการเชื่อมต่อ:\n1. เปิด Cisco AnyConnect\n2. กรอก Server: vpn.company.internal\n3. ใส่ Username/Password ด้านบน\n4. ตรวจสอบรหัส OTP จาก Google Authenticator',
      isPinned: true,
    },
    {
      title: 'Server ฐานข้อมูล Production',
      category: 'Server',
      url: 'ssh://db.prod.internal:2222',
      username: 'ubuntu',
      password: 'ProdDbRoot$Key998!',
      notes: 'วิธีการรีสตาร์ท Service หากค้าง:\n```bash\nsudo systemctl status postgresql\nsudo systemctl restart postgresql\n```\n*ห้ามปิดเครื่องโดยไม่สั่ง sync disk*',
      isPinned: true,
    },
    {
      title: 'อีเมลแผนกจัดซื้อ (Shared)',
      category: 'Work',
      url: 'https://mail.google.com',
      username: 'procurement@company.com',
      password: 'BuyItems@P@ss2026',
      notes: 'ใช้สำหรับส่งใบสั่งซื้อ (PO) ให้กับ Supplier\n- ปลายเดือนต้องจัดเก็บไฟล์แนบเข้า Google Drive แผนก',
      isPinned: false,
    },
  ];

  for (const item of defaultEntries) {
    saveEntry(item);
  }
}

