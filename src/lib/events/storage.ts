import { LunarEvent } from './types';

const STORAGE_KEY = 'lich_van_nien_events_v1';

export function loadEvents(): LunarEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveEvents(events: LunarEvent[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
}

export function normalizeEventsArray(data: unknown): LunarEvent[] {
  if (!Array.isArray(data)) {
    throw new Error('Dữ liệu JSON không hợp lệ (cần mảng sự kiện).');
  }
  return data.filter(
    (item): item is LunarEvent =>
      typeof item === 'object' &&
      item !== null &&
      typeof item.id === 'string' &&
      typeof item.title === 'string' &&
      typeof item.day === 'number' &&
      typeof item.month === 'number' &&
      (item.calendarType === 'lunar' || item.calendarType === 'solar')
  );
}

export function parseImportedEventsJson(rawJson: string): LunarEvent[] {
  return normalizeEventsArray(JSON.parse(rawJson));
}

export function mergeImportedEvents(
  prev: LunarEvent[],
  incoming: LunarEvent[],
  now = new Date().toISOString()
): LunarEvent[] {
  const indexById = new Map<string, number>();
  const merged = [...prev];
  for (let i = 0; i < merged.length; i++) {
    indexById.set(merged[i].id, i);
  }

  for (const item of incoming) {
    const existingIdx = indexById.get(item.id);
    if (existingIdx === undefined) {
      indexById.set(item.id, merged.length);
      merged.push({
        ...item,
        updatedAt: item.updatedAt ?? now,
      });
      continue;
    }

    const existing = merged[existingIdx];
    if (existing.deletedAt && !item.deletedAt) {
      const { deletedAt: _dropped, ...rest } = item;
      merged[existingIdx] = {
        ...rest,
        updatedAt: now,
      };
    }
  }

  return merged;
}
