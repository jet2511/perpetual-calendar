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
