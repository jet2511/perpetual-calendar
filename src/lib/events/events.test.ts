import { describe, it, expect } from 'vitest';
import { resolveEventOccurrences, getDaysUntilNextOccurrence } from './resolver';
import { generateICS } from './ics';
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
