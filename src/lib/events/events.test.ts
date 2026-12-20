import { describe, it, expect } from 'vitest';
import { resolveEventOccurrences, getDaysUntilNextOccurrence } from './resolver';
import { generateICS } from './ics';
import { mergeImportedEvents } from './storage';
import { LunarEvent } from './types';

const sampleEvent: LunarEvent = {
  id: 'ev-1',
  title: 'Giỗ Ông Nội',
  category: 'gio',
  calendarType: 'lunar',
  day: 30,
  month: 12,
  isLeapMonth: false,
  reminderDaysBefore: 1,
  note: 'Chuẩn bị mâm cơm',
  createdAt: '2026-01-01T00:00:00.000Z',
};

describe('Lunar Event Resolver & ICS Export', () => {
  it('resolves lunar day 30 in a 29-day month by falling back to 29 with flag', () => {
    const occurrences = resolveEventOccurrences(sampleEvent, 2024, 1);
    expect(occurrences).toHaveLength(1);
    expect(occurrences[0].adjustedFromDay30).toBe(true);
    expect(occurrences[0].solarDate).toEqual({ day: 28, month: 1, year: 2025 });
  });

  it('computes countdown days accurately', () => {
    const fixedSolarEvent: LunarEvent = {
      ...sampleEvent,
      id: 'ev-2',
      title: 'Sinh nhật',
      calendarType: 'solar',
      day: 20,
      month: 12,
    };
    const next = getDaysUntilNextOccurrence(fixedSolarEvent, new Date(2026, 11, 15));
    expect(next?.daysUntil).toBe(5);
  });

  it('generates valid RFC 5545 ICS content with VALARM', () => {
    const ics = generateICS([sampleEvent], 2025, 3);
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('SUMMARY:Giỗ Ông Nội');
    expect(ics).toContain('BEGIN:VALARM');
    expect(ics).toContain('END:VCALENDAR');
  });
});

function makeEvent(overrides: Partial<LunarEvent> & { id: string }): LunarEvent {
  return {
    title: 'Giỗ ông',
    category: 'gio',
    calendarType: 'lunar',
    day: 15,
    month: 7,
    isLeapMonth: false,
    reminderDaysBefore: 1,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('mergeImportedEvents', () => {
  it('appends new events and keeps existing active events unchanged', () => {
    const existing = [makeEvent({ id: '1', title: 'Existing Active' })];
    const incoming = [
      makeEvent({ id: '1', title: 'Incoming Duplicate' }),
      makeEvent({ id: '2', title: 'Brand New', updatedAt: undefined }),
    ];

    const result = mergeImportedEvents(existing, incoming, '2026-12-20T10:00:00.000Z');
    expect(result).toHaveLength(2);
    expect(result[0].title).toBe('Existing Active');
    expect(result[1].title).toBe('Brand New');
    expect(result[1].updatedAt).toBe('2026-12-20T10:00:00.000Z');
  });

  it('restores a soft-deleted event when re-imported from backup', () => {
    const existing = [
      makeEvent({
        id: '1',
        title: 'Deleted Event',
        updatedAt: '2026-12-10T00:00:00.000Z',
        deletedAt: '2026-12-10T00:00:00.000Z',
      }),
    ];
    const incoming = [
      makeEvent({
        id: '1',
        title: 'Restored Event',
        updatedAt: '2026-01-01T00:00:00.000Z',
      }),
    ];

    const result = mergeImportedEvents(existing, incoming, '2026-12-20T10:00:00.000Z');
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('Restored Event');
    expect(result[0].deletedAt).toBeUndefined();
    expect(result[0].updatedAt).toBe('2026-12-20T10:00:00.000Z');
  });
});
