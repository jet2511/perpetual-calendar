import type { LunarEvent } from '../events/types';
import type { QuickNotesMap } from '../notes/types';

function toTimestamp(iso?: string): number {
  if (!iso) return 0;
  const parsed = Date.parse(iso);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function mergeEventsByUpdatedAt(
  localEvents: LunarEvent[],
  cloudEvents: LunarEvent[],
  preferLocalOnEqual = false
): LunarEvent[] {
  const merged = new Map<string, LunarEvent>();

  for (const item of cloudEvents) {
    merged.set(item.id, item);
  }

  for (const localItem of localEvents) {
    const cloudItem = merged.get(localItem.id);
    if (!cloudItem) {
      merged.set(localItem.id, localItem);
      continue;
    }

    const localTs =
      toTimestamp(localItem.updatedAt) ||
      toTimestamp(localItem.deletedAt) ||
      toTimestamp(localItem.createdAt);
    const cloudTs =
      toTimestamp(cloudItem.updatedAt) ||
      toTimestamp(cloudItem.deletedAt) ||
      toTimestamp(cloudItem.createdAt);

    if (localTs > cloudTs || (preferLocalOnEqual && localTs === cloudTs)) {
      merged.set(localItem.id, localItem);
    }
  }

  return Array.from(merged.values());
}

export function filterActiveEvents(events: LunarEvent[]): LunarEvent[] {
  return events.filter((ev) => !ev.deletedAt);
}

export function mergeNotesByUpdatedAt(
  localNotes: QuickNotesMap,
  cloudNotes: QuickNotesMap,
  preferLocalOnEqual = false
): QuickNotesMap {
  const merged: QuickNotesMap = { ...cloudNotes };

  for (const [isoDate, localNote] of Object.entries(localNotes)) {
    const cloudNote = merged[isoDate];
    if (!cloudNote) {
      merged[isoDate] = localNote;
      continue;
    }

    const localTs = toTimestamp(localNote.updatedAt) || toTimestamp(localNote.deletedAt);
    const cloudTs = toTimestamp(cloudNote.updatedAt) || toTimestamp(cloudNote.deletedAt);

    if (localTs > cloudTs || (preferLocalOnEqual && localTs === cloudTs)) {
      merged[isoDate] = localNote;
    }
  }

  return merged;
}

export function filterActiveNotes(notes: QuickNotesMap): QuickNotesMap {
  const active: QuickNotesMap = {};
  for (const [isoDate, note] of Object.entries(notes)) {
    if (!note.deletedAt && note.content.trim()) {
      active[isoDate] = note;
    }
  }
  return active;
}

export function buildEventsSignature(events: LunarEvent[]): string {
  const sorted = [...events].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return JSON.stringify(
    sorted.map((e) => ({
      id: e.id,
      title: e.title,
      category: e.category,
      calendarType: e.calendarType,
      day: e.day,
      month: e.month,
      isLeapMonth: e.isLeapMonth,
      reminderDaysBefore: e.reminderDaysBefore,
      note: e.note ?? '',
      createdAt: e.createdAt,
      updatedAt: e.updatedAt ?? '',
      deletedAt: e.deletedAt ?? '',
    }))
  );
}

export function buildNotesSignature(notes: QuickNotesMap): string {
  const sortedKeys = Object.keys(notes).sort();
  return JSON.stringify(
    sortedKeys.map((key) => {
      const n = notes[key];
      return {
        key,
        isoDate: n.isoDate,
        content: n.content,
        updatedAt: n.updatedAt ?? '',
        deletedAt: n.deletedAt ?? '',
      };
    })
  );
}

export function buildSyncSignature(
  events: LunarEvent[],
  notes: QuickNotesMap,
  theme: 'light' | 'dark'
): string {
  return `${theme}|${buildEventsSignature(events)}|${buildNotesSignature(notes)}`;
}

export const DEFAULT_TOMBSTONE_TTL_MS = 90 * 24 * 60 * 60 * 1000;

export function pruneExpiredEventTombstones(
  events: LunarEvent[],
  nowMs = Date.now(),
  ttlMs = DEFAULT_TOMBSTONE_TTL_MS
): LunarEvent[] {
  return events.filter((ev) => {
    if (!ev.deletedAt) return true;
    const deletedTs = toTimestamp(ev.deletedAt);
    if (deletedTs === 0) return false;
    return nowMs - deletedTs < ttlMs;
  });
}

export function pruneExpiredNoteTombstones(
  notes: QuickNotesMap,
  nowMs = Date.now(),
  ttlMs = DEFAULT_TOMBSTONE_TTL_MS
): QuickNotesMap {
  const result: QuickNotesMap = {};
  for (const [isoDate, note] of Object.entries(notes)) {
    if (!note.deletedAt) {
      result[isoDate] = note;
      continue;
    }
    const deletedTs = toTimestamp(note.deletedAt);
    if (deletedTs > 0 && nowMs - deletedTs < ttlMs) {
      result[isoDate] = note;
    }
  }
  return result;
}

export function mergeThemeByUpdatedAt(
  localTheme: 'light' | 'dark',
  localUpdatedAt: string,
  cloudPrefs: { theme?: unknown; updatedAt?: unknown } | undefined,
  preferLocalOnEqual = false
): { theme: 'light' | 'dark'; updatedAt: string } {
  const cloudTheme =
    cloudPrefs?.theme === 'light' || cloudPrefs?.theme === 'dark' ? cloudPrefs.theme : null;
  if (!cloudTheme) {
    return { theme: localTheme, updatedAt: localUpdatedAt };
  }

  const cloudUpdatedAt = typeof cloudPrefs?.updatedAt === 'string' ? cloudPrefs.updatedAt : '';
  const localTs = toTimestamp(localUpdatedAt);
  const cloudTs = toTimestamp(cloudUpdatedAt);

  if (localTs > cloudTs || (preferLocalOnEqual && localTs === cloudTs)) {
    return { theme: localTheme, updatedAt: localUpdatedAt };
  }

  return { theme: cloudTheme, updatedAt: cloudUpdatedAt || localUpdatedAt };
}
