import { describe, expect, it } from 'vitest';
import { stripUndefinedDeep } from './firestoreSync';

describe('stripUndefinedDeep', () => {
  it('removes undefined object properties recursively and keeps valid falsy values', () => {
    const input = {
      events: [
        {
          id: '1',
          title: 'Giỗ ông',
          note: undefined,
          isLeapMonth: false,
          reminderDaysBefore: 0,
        },
      ],
      notes: {
        '2026-12-20': {
          isoDate: '2026-12-20',
          content: '',
          updatedAt: '2026-12-20T00:00:00.000Z',
          deletedAt: undefined,
        },
      },
      extra: undefined,
    };

    expect(stripUndefinedDeep(input)).toEqual({
      events: [
        {
          id: '1',
          title: 'Giỗ ông',
          isLeapMonth: false,
          reminderDaysBefore: 0,
        },
      ],
      notes: {
        '2026-12-20': {
          isoDate: '2026-12-20',
          content: '',
          updatedAt: '2026-12-20T00:00:00.000Z',
        },
      },
    });
  });

  it('preserves non-plain object instances like Date', () => {
    const now = new Date('2026-12-20T00:00:00.000Z');
    const cleaned = stripUndefinedDeep({ createdAt: now, drop: undefined });
    expect(cleaned).toEqual({ createdAt: now });
  });

  it('filters undefined elements from arrays', () => {
    const cleaned = stripUndefinedDeep({ items: ['a', undefined, { b: 1, c: undefined }] });
    expect(cleaned).toEqual({ items: ['a', { b: 1 }] });
  });
});
