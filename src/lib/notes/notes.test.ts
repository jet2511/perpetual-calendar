import { describe, expect, it } from 'vitest';
import { filterActiveNotes } from '../sync/merge';
import { parseQuickNotesMap, upsertQuickNote } from './storage';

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
