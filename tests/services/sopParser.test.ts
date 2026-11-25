import { describe, it, expect } from 'vitest';
import {
  parseSopBlocks,
  toggleSopChecklistLine,
  formatSanitizedSopShareText,
} from '../../src/services/sopParser';

describe('SOP Parser Service', () => {
  it('parses headings, checklists, lists, paragraphs, and fenced code blocks', () => {
    const notes = [
      '# คู่มือรีสตาร์ท DB',
      '- [ ] ตรวจสอบสถานะ',
      '- [x] แจ้งทีมก่อนรีสตาร์ท',
      '```bash',
      'sudo systemctl status postgresql',
      'sudo systemctl restart postgresql',
      '```',
      '1. ทดสอบเชื่อมต่ออีกครั้ง',
    ].join('\n');

    const blocks = parseSopBlocks(notes);
    expect(blocks).toHaveLength(5);
    expect(blocks[0]).toMatchObject({ type: 'heading', level: 1, text: 'คู่มือรีสตาร์ท DB' });
    expect(blocks[1]).toMatchObject({ type: 'checklist', checked: false, text: 'ตรวจสอบสถานะ', lineIndex: 1 });
    expect(blocks[2]).toMatchObject({ type: 'checklist', checked: true, text: 'แจ้งทีมก่อนรีสตาร์ท', lineIndex: 2 });
    expect(blocks[3]).toMatchObject({
      type: 'code',
      language: 'bash',
      code: 'sudo systemctl status postgresql\nsudo systemctl restart postgresql',
    });
    expect(blocks[4]).toMatchObject({ type: 'list', marker: '1.', text: 'ทดสอบเชื่อมต่ออีกครั้ง' });
  });

  it('toggles checklist item on the exact target line without modifying other lines', () => {
    const notes = 'หัวข้อ\n- [ ] ขั้นที่ 1\n- [x] ขั้นที่ 2';
    const checked = toggleSopChecklistLine(notes, 1);
    expect(checked).toBe('หัวข้อ\n- [x] ขั้นที่ 1\n- [x] ขั้นที่ 2');

    const unchecked = toggleSopChecklistLine(checked, 2);
    expect(unchecked).toBe('หัวข้อ\n- [x] ขั้นที่ 1\n- [ ] ขั้นที่ 2');
  });

  it('formats sanitized SOP share text without credentials', () => {
    const text = formatSanitizedSopShareText({
      title: 'Server Production',
      category: 'Server',
      notes: '1. รันคำสั่ง restart',
    });

    expect(text).toContain('[SOP] Server Production (Server)');
    expect(text).toContain('1. รันคำสั่ง restart');
    expect(text).not.toContain('password');
  });
});
