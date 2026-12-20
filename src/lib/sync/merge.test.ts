import { describe, expect, it } from 'vitest';
import {
  buildSyncSignature,
  filterActiveEvents,
  filterActiveNotes,
  mergeEventsByUpdatedAt,
  mergeNotesByUpdatedAt,
  mergeThemeByUpdatedAt,
  pruneExpiredEventTombstones,
  pruneExpiredNoteTombstones,
  reconcileRemoteSnapshot,
} from './merge';
import type { LunarEvent } from '../events/types';
import type { QuickNotesMap } from '../notes/types';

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

describe('sync merge helpers', () => {
  it('merges events by latest updatedAt (LWW)', () => {
    const local = [
      makeEvent({ id: '1', title: 'Local newer', updatedAt: '2026-02-02T00:00:00.000Z' }),
      makeEvent({ id: '2', title: 'Local older', updatedAt: '2026-01-01T00:00:00.000Z' }),
      makeEvent({ id: '3', title: 'Local only' }),
    ];
    const cloud = [
      makeEvent({ id: '1', title: 'Cloud older', updatedAt: '2026-01-10T00:00:00.000Z' }),
      makeEvent({ id: '2', title: 'Cloud newer', updatedAt: '2026-03-01T00:00:00.000Z' }),
      makeEvent({ id: '4', title: 'Cloud only' }),
    ];

    const merged = mergeEventsByUpdatedAt(local, cloud);
    const byId = new Map(merged.map((e) => [e.id, e]));

    expect(byId.size).toBe(4);
    expect(byId.get('1')?.title).toBe('Local newer');
    expect(byId.get('2')?.title).toBe('Cloud newer');
    expect(byId.get('3')?.title).toBe('Local only');
    expect(byId.get('4')?.title).toBe('Cloud only');
  });

  it('prefers local when timestamps tie and preferLocalOnEqual is true', () => {
    const ts = '2026-02-01T00:00:00.000Z';
    const merged = mergeEventsByUpdatedAt(
      [makeEvent({ id: '1', title: 'Local', updatedAt: ts })],
      [makeEvent({ id: '1', title: 'Cloud', updatedAt: ts })],
      true
    );
    expect(merged[0].title).toBe('Local');
  });

  it('keeps tombstones during merge and filters deleted events for UI', () => {
    const deleted = makeEvent({
      id: '1',
      updatedAt: '2026-04-01T00:00:00.000Z',
      deletedAt: '2026-04-01T00:00:00.000Z',
    });
    const staleCloud = makeEvent({
      id: '1',
      updatedAt: '2026-01-01T00:00:00.000Z',
    });

    const merged = mergeEventsByUpdatedAt([deleted], [staleCloud]);
    expect(merged).toHaveLength(1);
    expect(merged[0].deletedAt).toBe('2026-04-01T00:00:00.000Z');
    expect(filterActiveEvents(merged)).toHaveLength(0);
  });

  it('merges notes by latest updatedAt and filters tombstones', () => {
    const local: QuickNotesMap = {
      '2026-12-19': {
        isoDate: '2026-12-19',
        content: 'Updated note',
        updatedAt: '2026-12-19T12:00:00.000Z',
      },
      '2026-12-20': {
        isoDate: '2026-12-20',
        content: '',
        updatedAt: '2026-12-20T12:00:00.000Z',
        deletedAt: '2026-12-20T12:00:00.000Z',
      },
    };
    const cloud: QuickNotesMap = {
      '2026-12-19': {
        isoDate: '2026-12-19',
        content: 'Old note',
        updatedAt: '2026-12-19T08:00:00.000Z',
      },
      '2026-12-20': {
        isoDate: '2026-12-20',
        content: 'Resurrected note',
        updatedAt: '2026-12-20T09:00:00.000Z',
      },
      '2026-12-21': {
        isoDate: '2026-12-21',
        content: 'Cloud only',
        updatedAt: '2026-12-21T08:00:00.000Z',
      },
    };

    const merged = mergeNotesByUpdatedAt(local, cloud);
    expect(merged['2026-12-19'].content).toBe('Updated note');
    expect(merged['2026-12-20'].deletedAt).toBe('2026-12-20T12:00:00.000Z');
    expect(merged['2026-12-21'].content).toBe('Cloud only');

    const active = filterActiveNotes(merged);
    expect(Object.keys(active).sort()).toEqual(['2026-12-19', '2026-12-21']);
  });

  it('produces identical sync signature regardless of event order or note key order', () => {
    const evA = makeEvent({ id: 'a', title: 'A' });
    const evB = makeEvent({ id: 'b', title: 'B' });
    const notes1: QuickNotesMap = {
      '2026-01-01': { isoDate: '2026-01-01', content: 'One', updatedAt: '2026-01-01T00:00:00.000Z' },
      '2026-01-02': { isoDate: '2026-01-02', content: 'Two', updatedAt: '2026-01-02T00:00:00.000Z' },
    };
    const notes2: QuickNotesMap = {
      '2026-01-02': { isoDate: '2026-01-02', content: 'Two', updatedAt: '2026-01-02T00:00:00.000Z' },
      '2026-01-01': { isoDate: '2026-01-01', content: 'One', updatedAt: '2026-01-01T00:00:00.000Z' },
    };

    expect(buildSyncSignature([evA, evB], notes1, 'light')).toBe(
      buildSyncSignature([evB, evA], notes2, 'light')
    );
    expect(buildSyncSignature([evA, evB], notes1, 'light')).not.toBe(
      buildSyncSignature([evA, evB], notes1, 'dark')
    );
  });

  it('falls back to deletedAt when updatedAt is an empty string', () => {
    const localNote: QuickNotesMap = {
      '2026-12-20': {
        isoDate: '2026-12-20',
        content: '',
        updatedAt: '',
        deletedAt: '2026-12-20T12:00:00.000Z',
      },
    };
    const cloudNote: QuickNotesMap = {
      '2026-12-20': {
        isoDate: '2026-12-20',
        content: 'Old content',
        updatedAt: '2026-12-20T08:00:00.000Z',
      },
    };

    const merged = mergeNotesByUpdatedAt(localNote, cloudNote);
    expect(merged['2026-12-20'].deletedAt).toBe('2026-12-20T12:00:00.000Z');
  });

  it('prefers cloud on timestamp tie by default and falls back when updatedAt is invalid', () => {
    const ts = '2026-02-01T00:00:00.000Z';
    const tied = mergeEventsByUpdatedAt(
      [makeEvent({ id: '1', title: 'Local', updatedAt: ts })],
      [makeEvent({ id: '1', title: 'Cloud', updatedAt: ts })]
    );
    expect(tied[0].title).toBe('Cloud');

    const invalidTsMerged = mergeEventsByUpdatedAt(
      [
        makeEvent({
          id: '2',
          title: 'Local Deleted',
          updatedAt: 'invalid-date',
          deletedAt: '2026-12-20T12:00:00.000Z',
        }),
      ],
      [makeEvent({ id: '2', title: 'Cloud Older', updatedAt: '2026-12-19T12:00:00.000Z' })]
    );
    expect(invalidTsMerged[0].deletedAt).toBe('2026-12-20T12:00:00.000Z');
  });

  it('prunes expired tombstones while keeping active items and recent tombstones', () => {
    const nowMs = Date.parse('2026-12-20T00:00:00.000Z');
    const oldDeletedAt = '2026-08-01T00:00:00.000Z';
    const recentDeletedAt = '2026-12-01T00:00:00.000Z';

    const events = [
      makeEvent({ id: 'active' }),
      makeEvent({ id: 'old-del', updatedAt: oldDeletedAt, deletedAt: oldDeletedAt }),
      makeEvent({ id: 'recent-del', updatedAt: recentDeletedAt, deletedAt: recentDeletedAt }),
    ];

    const prunedEvents = pruneExpiredEventTombstones(events, nowMs);
    expect(prunedEvents.map((e) => e.id).sort()).toEqual(['active', 'recent-del']);

    const notes: QuickNotesMap = {
      '2026-01-01': { isoDate: '2026-01-01', content: 'Keep', updatedAt: oldDeletedAt },
      '2026-08-01': {
        isoDate: '2026-08-01',
        content: '',
        updatedAt: oldDeletedAt,
        deletedAt: oldDeletedAt,
      },
      '2026-12-01': {
        isoDate: '2026-12-01',
        content: '',
        updatedAt: recentDeletedAt,
        deletedAt: recentDeletedAt,
      },
    };

    const prunedNotes = pruneExpiredNoteTombstones(notes, nowMs);
    expect(Object.keys(prunedNotes).sort()).toEqual(['2026-01-01', '2026-12-01']);
  });

  it('merges theme preferences by latest updatedAt (LWW)', () => {
    expect(
      mergeThemeByUpdatedAt(
        'light',
        '2026-12-20T10:00:00.000Z',
        { theme: 'dark', updatedAt: '2026-12-20T09:00:00.000Z' },
        false
      )
    ).toEqual({ theme: 'light', updatedAt: '2026-12-20T10:00:00.000Z' });

    expect(
      mergeThemeByUpdatedAt(
        'light',
        '2026-12-20T08:00:00.000Z',
        { theme: 'dark', updatedAt: '2026-12-20T09:00:00.000Z' },
        false
      )
    ).toEqual({ theme: 'dark', updatedAt: '2026-12-20T09:00:00.000Z' });

    expect(
      mergeThemeByUpdatedAt(
        'light',
        '2026-12-20T09:00:00.000Z',
        { theme: 'dark', updatedAt: '2026-12-20T09:00:00.000Z' },
        true
      )
    ).toEqual({ theme: 'light', updatedAt: '2026-12-20T09:00:00.000Z' });

    expect(mergeThemeByUpdatedAt('light', '2026-12-20T09:00:00.000Z', undefined, false)).toEqual({
      theme: 'light',
      updatedAt: '2026-12-20T09:00:00.000Z',
    });
  });
});

describe('reconcileRemoteSnapshot', () => {
  it('merges local and cloud events and requests push when merged differs from cloud', () => {
    const localEvent = makeEvent({ id: 'local-1', title: 'Local only' });
    const cloudEvent = makeEvent({ id: 'cloud-1', title: 'Cloud only' });

    const result = reconcileRemoteSnapshot(
      {
        events: [localEvent],
        notes: {},
        theme: 'light',
        themeUpdatedAt: '1970-01-01T00:00:00.000Z',
      },
      {
        events: [cloudEvent],
        notes: {},
        preferences: { theme: 'light', updatedAt: '2026-12-20T00:00:00.000Z' },
      },
      false
    );

    expect(result.mergedEvents.map((e) => e.id).sort()).toEqual(['cloud-1', 'local-1']);
    expect(result.shouldApplyEvents).toBe(true);
    expect(result.shouldPush).toBe(true);
  });

  it('skips push and apply when local and cloud are already in sync', () => {
    const ev = makeEvent({ id: '1', title: 'Same' });
    const result = reconcileRemoteSnapshot(
      {
        events: [ev],
        notes: {},
        theme: 'dark',
        themeUpdatedAt: '2026-12-20T00:00:00.000Z',
      },
      {
        events: [ev],
        notes: {},
        preferences: { theme: 'dark', updatedAt: '2026-12-20T00:00:00.000Z' },
      },
      false
    );

    expect(result.shouldApplyEvents).toBe(false);
    expect(result.shouldApplyNotes).toBe(false);
    expect(result.shouldApplyTheme).toBe(false);
    expect(result.shouldPush).toBe(false);
  });

  it('schedules push to clean up expired tombstones on cloud', () => {
    const nowMs = Date.parse('2026-12-20T00:00:00.000Z');
    const expired = makeEvent({
      id: 'old',
      updatedAt: '2026-01-01T00:00:00.000Z',
      deletedAt: '2026-01-01T00:00:00.000Z',
    });

    const result = reconcileRemoteSnapshot(
      {
        events: [],
        notes: {},
        theme: 'light',
        themeUpdatedAt: '1970-01-01T00:00:00.000Z',
      },
      {
        events: [expired],
        notes: {},
        preferences: { theme: 'light', updatedAt: '2026-12-20T00:00:00.000Z' },
      },
      false,
      nowMs
    );

    expect(result.mergedEvents).toHaveLength(0);
    expect(result.shouldPush).toBe(true);
  });

  it('preserves local items when cloud document omits events or notes', () => {
    const localEvent = makeEvent({ id: '1', title: 'Keep local' });
    const result = reconcileRemoteSnapshot(
      {
        events: [localEvent],
        notes: {},
        theme: 'light',
        themeUpdatedAt: '1970-01-01T00:00:00.000Z',
      },
      {},
      false
    );

    expect(result.mergedEvents).toEqual([localEvent]);
    expect(result.shouldApplyEvents).toBe(false);
    expect(result.shouldPush).toBe(true);
  });
});
