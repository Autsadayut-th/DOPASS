import { Capacitor } from '@capacitor/core';
import { DopasEntry } from '../types/entry';
import { copyToClipboard } from './clipboard';

export type SopBlock =
  | { type: 'heading'; level: 1 | 2 | 3; text: string; lineIndex: number }
  | { type: 'code'; language: string; code: string; startLine: number }
  | { type: 'checklist'; checked: boolean; text: string; lineIndex: number }
  | { type: 'list'; marker: string; text: string; lineIndex: number }
  | { type: 'paragraph'; text: string; lineIndex: number };

const CHECKLIST_RE = /^(\s*[-*]\s+)\[([ xX])\]\s+(.*)$/;
const HEADING_RE = /^(#{1,3})\s+(.*)$/;
const LIST_RE = /^\s*([-*]|\d+\.)\s+(.*)$/;

export function parseSopBlocks(notes: string): SopBlock[] {
  if (!notes) return [];

  const lines = notes.replace(/\r\n/g, '\n').split('\n');
  const blocks: SopBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block: ```lang ... ```
    const fenceMatch = line.trim().match(/^```([a-zA-Z0-9_+-]*)$/);
    if (fenceMatch) {
      const language = fenceMatch[1] || 'text';
      const startLine = i;
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length && lines[i].trim().startsWith('```')) {
        i++;
      }
      blocks.push({
        type: 'code',
        language,
        code: codeLines.join('\n'),
        startLine,
      });
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Checklist: - [ ] item or - [x] item
    const checkMatch = line.match(CHECKLIST_RE);
    if (checkMatch) {
      blocks.push({
        type: 'checklist',
        checked: checkMatch[2].toLowerCase() === 'x',
        text: checkMatch[3],
        lineIndex: i,
      });
      i++;
      continue;
    }

    // Heading: #, ##, ###
    const headMatch = line.trim().match(HEADING_RE);
    if (headMatch) {
      blocks.push({
        type: 'heading',
        level: headMatch[1].length as 1 | 2 | 3,
        text: headMatch[2],
        lineIndex: i,
      });
      i++;
      continue;
    }

    // Bullet or numbered list
    const listMatch = line.match(LIST_RE);
    if (listMatch) {
      blocks.push({
        type: 'list',
        marker: listMatch[1],
        text: listMatch[2],
        lineIndex: i,
      });
      i++;
      continue;
    }

    // Plain paragraph line
    blocks.push({
      type: 'paragraph',
      text: line,
      lineIndex: i,
    });
    i++;
  }

  return blocks;
}

export function toggleSopChecklistLine(notes: string, lineIndex: number): string {
  const normalized = notes.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  if (lineIndex < 0 || lineIndex >= lines.length) return notes;

  const match = lines[lineIndex].match(CHECKLIST_RE);
  if (!match) return notes;

  const nextMark = match[2].toLowerCase() === 'x' ? ' ' : 'x';
  lines[lineIndex] = `${match[1]}[${nextMark}] ${match[3]}`;
  return lines.join('\n');
}

export function formatSanitizedSopShareText(
  entry: Pick<DopasEntry, 'title' | 'category' | 'notes'>
): string {
  const header = entry.category
    ? `[SOP] ${entry.title} (${entry.category})`
    : `[SOP] ${entry.title}`;
  return `${header}\n\n${entry.notes || ''}`.trim();
}

export async function shareSopOnly(
  entry: Pick<DopasEntry, 'title' | 'category' | 'notes'>
): Promise<'native-share' | 'copied'> {
  const text = formatSanitizedSopShareText(entry);

  if (Capacitor.isNativePlatform()) {
    const { Share } = await import('@capacitor/share');
    await Share.share({
      title: `SOP: ${entry.title}`,
      text,
      dialogTitle: 'แชร์ขั้นตอนการทำงาน (ไม่รวมรหัสผ่าน)',
    });
    return 'native-share';
  }

  const ok = await copyToClipboard(text);
  if (!ok) {
    throw new Error('ไม่สามารถคัดลอก SOP ลงคลิปบอร์ดได้');
  }
  return 'copied';
}
