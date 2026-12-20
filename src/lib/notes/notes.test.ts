import { describe, expect, it } from 'vitest';
import { filterActiveNotes } from '../sync/merge';
import { mergeImportedNotes, parseQuickNotesMap, upsertQuickNote } from './storage';

describe('quick notes storage', () => {
  it('upserts and deletes a note by isoDate', () => {
    const initial = parseQuickNotesMap('{}');
    const updated = upsertQuickNote(initial, '2026-12-18', 'Mua hoa quả thắp hương');
    expect(updated['2026-12-18']?.content).toBe('Mua hoa quả thắp hương');

    const reloaded = parseQuickNotesMap(JSON.stringify(updated));
    expect(reloaded['2026-12-18']?.content).toBe('Mua hoa quả thắp hương');

    const cleared = upsertQuickNote(reloaded, '2026-12-18', '   ');
    expect(cleared['2026-12-18']?.deletedAt).toBeTruthy();
    expect(filterActiveNotes(cleared)['2026-12-18']).toBeUndefined();
  });

  it('returns empty object on invalid JSON', () => {
    expect(parseQuickNotesMap('invalid-json')).toEqual({});
    expect(parseQuickNotesMap('[]')).toEqual({});
  });

  it('ignores dangerous prototype keys when parsing notes JSON', () => {
    const raw =
      '{"__proto__":{"content":"bad"},"constructor":{"content":"bad"},"2026-12-18":{"content":"ok"}}';
    const parsed = parseQuickNotesMap(raw);
    expect(Object.prototype.hasOwnProperty.call(parsed, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(parsed, 'constructor')).toBe(false);
    expect(parsed['2026-12-18']?.content).toBe('ok');
  });
});

describe('mergeImportedNotes', () => {
  it('restores a soft-deleted note when importing an active backup note', () => {
    const prev = {
      '2026-12-18': {
        isoDate: '2026-12-18',
        content: '',
        updatedAt: '2026-12-19T00:00:00.000Z',
        deletedAt: '2026-12-19T00:00:00.000Z',
      },
    };
    const incoming = {
      '2026-12-18': {
        isoDate: '2026-12-18',
        content: 'Khôi phục ghi chú',
        updatedAt: '2026-12-18T00:00:00.000Z',
      },
    };

    const result = mergeImportedNotes(prev, incoming, '2026-12-20T10:00:00.000Z');
    expect(result['2026-12-18'].content).toBe('Khôi phục ghi chú');
    expect(result['2026-12-18'].deletedAt).toBeUndefined();
    expect(result['2026-12-18'].updatedAt).toBe('2026-12-20T10:00:00.000Z');
  });

  it('keeps a newer active local note when importing an older backup note', () => {
    const prev = {
      '2026-12-18': {
        isoDate: '2026-12-18',
        content: 'Bản mới hơn',
        updatedAt: '2026-12-20T09:00:00.000Z',
      },
    };
    const incoming = {
      '2026-12-18': {
        isoDate: '2026-12-18',
        content: 'Bản cũ hơn',
        updatedAt: '2026-12-18T09:00:00.000Z',
      },
    };

    const result = mergeImportedNotes(prev, incoming, '2026-12-20T10:00:00.000Z');
    expect(result['2026-12-18'].content).toBe('Bản mới hơn');
  });
});
