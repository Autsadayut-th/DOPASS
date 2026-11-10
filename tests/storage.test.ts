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
    expect(entries[0].title).toBeDefined();
    expect(entries[0].password).toBeDefined();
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
    expect(created.createdAt).toBeDefined();
    expect(created.updatedAt).toBeDefined();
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
    expect(getEntries().find(e => e.id === created.id)?.title).toBe('Database Prod');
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

  it('toggles pin status', () => {
    const created = saveEntry({
      title: 'Pinned Test',
      category: 'General',
      username: 'u',
      password: 'p',
      notes: '',
      isPinned: false
    });
    const pinned = togglePin(created.id);
    expect(pinned?.isPinned).toBe(true);
    const unpinned = togglePin(created.id);
    expect(unpinned?.isPinned).toBe(false);
  });
});

