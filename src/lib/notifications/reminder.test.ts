import { describe, expect, it } from 'vitest';
import { getDueReminders } from './reminder';
import { EventOccurrence } from '../events/types';

describe('getDueReminders', () => {
  it('filters occurrences within reminderDaysBefore window', () => {
    const baseEvent = {
      id: '1',
      title: 'Giỗ ông',
      category: 'gio' as const,
      calendarType: 'lunar' as const,
      day: 10,
      month: 5,
      isLeapMonth: false,
      reminderDaysBefore: 3,
      createdAt: '2026-01-01',
    };
    const occs: EventOccurrence[] = [
      {
        event: baseEvent,
        lunarYear: 2026,
        solarDate: { day: 1, month: 6, year: 2026 },
        adjustedFromDay30: false,
        isoDate: '2026-06-01',
        daysUntil: 2,
      },
      {
        event: { ...baseEvent, id: '2' },
        lunarYear: 2026,
        solarDate: { day: 10, month: 6, year: 2026 },
        adjustedFromDay30: false,
        isoDate: '2026-06-10',
        daysUntil: 11,
      },
    ];
    const due = getDueReminders(occs);
    expect(due).toHaveLength(1);
    expect(due[0].event.id).toBe('1');
  });

  it('handles boundary values (daysUntil = -1, 0, and exact reminderDaysBefore)', () => {
    const baseEvent = {
      id: 'b',
      title: 'Test',
      category: 'khac' as const,
      calendarType: 'lunar' as const,
      day: 1,
      month: 1,
      isLeapMonth: false,
      reminderDaysBefore: 3,
      createdAt: '2026-01-01',
    };
    const makeOcc = (id: string, daysUntil: number): EventOccurrence => ({
      event: { ...baseEvent, id },
      lunarYear: 2026,
      solarDate: { day: 1, month: 6, year: 2026 },
      adjustedFromDay30: false,
      isoDate: '2026-06-01',
      daysUntil,
    });
    const due = getDueReminders([makeOcc('past', -1), makeOcc('today', 0), makeOcc('edge', 3), makeOcc('far', 4)]);
    expect(due.map((d) => d.event.id)).toEqual(['today', 'edge']);
  });
});
