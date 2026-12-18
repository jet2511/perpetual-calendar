import { EventOccurrence } from '../events/types';

export interface NotificationSettings {
  enabled: boolean;
  lastNotifiedIso: string | null;
}

const NOTIFY_STORAGE_KEY = 'lich_van_nien_notify_v1';

export function getDueReminders(occurrences: EventOccurrence[]): EventOccurrence[] {
  return occurrences.filter(
    (occ) => occ.daysUntil >= 0 && occ.daysUntil <= Math.max(0, occ.event.reminderDaysBefore)
  );
}

export function loadNotificationSettings(): NotificationSettings {
  try {
    const raw = localStorage.getItem(NOTIFY_STORAGE_KEY);
    if (!raw) return { enabled: false, lastNotifiedIso: null };
    const parsed = JSON.parse(raw);
    return {
      enabled: Boolean(parsed?.enabled),
      lastNotifiedIso: typeof parsed?.lastNotifiedIso === 'string' ? parsed.lastNotifiedIso : null,
    };
  } catch {
    return { enabled: false, lastNotifiedIso: null };
  }
}

export function saveNotificationSettings(settings: NotificationSettings): void {
  try {
    localStorage.setItem(NOTIFY_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota or restricted environment errors
  }
}
