import { describe, it, expect } from 'vitest';
import { filterEntries } from '../../src/services/filter';
import { DopasEntry } from '../../src/types/entry';

const sampleEntries: DopasEntry[] = [
  {
    id: '1',
    title: 'VPN สำนักงาน',
    category: 'Work',
    username: 'somchai',
    password: 'pass1',
    notes: 'เปิด Cisco AnyConnect แล้วกด connect',
    isPinned: true,
    createdAt: 1000,
    updatedAt: 1000,
  },
  {
    id: '2',
    title: 'Database Server (Prod)',
    category: 'Server',
    username: 'postgres',
    password: 'pass2',
    notes: 'คำสั่ง restart: systemctl restart postgresql',
    isPinned: false,
    createdAt: 2000,
    updatedAt: 2000,
  },
  {
    id: '3',
    title: 'Facebook Fanpage Admin',
    category: 'Social',
    username: 'admin@page.com',
    password: 'pass3',
    notes: 'สำหรับตอบแชทลูกค้า',
    isPinned: false,
    createdAt: 3000,
    updatedAt: 3000,
  },
];

describe('Filter Service', () => {
  it('returns all entries when query is empty and category is All', () => {
    const result = filterEntries(sampleEntries, '', 'All');
    expect(result).toHaveLength(3);
  });

  it('filters by category', () => {
    const result = filterEntries(sampleEntries, '', 'Server');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('2');
  });

  it('filters by pinned category', () => {
    const result = filterEntries(sampleEntries, '', 'Pinned');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('1');
  });

  it('searches case-insensitively in title', () => {
    const result = filterEntries(sampleEntries, 'vpn', 'All');
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('VPN สำนักงาน');
  });

  it('searches in username', () => {
    const result = filterEntries(sampleEntries, 'postgres', 'All');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('2');
  });

  it('searches in SOP notes content', () => {
    const result = filterEntries(sampleEntries, 'cisco', 'All');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('1');
  });

  it('handles regex special characters safely without throwing', () => {
    const result = filterEntries(sampleEntries, '(Prod)', 'All');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('2');
  });

  it('sorts pinned entries to the top while preserving relative order', () => {
    const unsorted: DopasEntry[] = [
      { ...sampleEntries[1], isPinned: false },
      { ...sampleEntries[2], isPinned: true },
      { ...sampleEntries[0], isPinned: true },
    ];
    const result = filterEntries(unsorted, '', 'All');
    expect(result.map((e) => e.id)).toEqual(['3', '1', '2']);
  });
});

