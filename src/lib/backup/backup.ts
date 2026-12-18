import { normalizeEventsArray } from '../events/storage';
import { LunarEvent } from '../events/types';
import { normalizeQuickNotesMap } from '../notes/storage';
import { QuickNotesMap } from '../notes/types';

export interface BackupPayloadV2 {
  version: 2;
  exportedAt: string;
  events: LunarEvent[];
  notes: QuickNotesMap;
}

export function createBackupPayload(events: LunarEvent[], notes: QuickNotesMap): BackupPayloadV2 {
  return {
    version: 2,
    exportedAt: new Date().toISOString(),
    events,
    notes,
  };
}

export function parseBackupJson(rawJson: string): {
  events: LunarEvent[];
  notes: QuickNotesMap;
} {
  const parsed = JSON.parse(rawJson);
  if (Array.isArray(parsed)) {
    return {
      events: normalizeEventsArray(parsed),
      notes: {},
    };
  }
  if (typeof parsed === 'object' && parsed !== null && Array.isArray(parsed.events)) {
    if (
      parsed.notes !== undefined &&
      (typeof parsed.notes !== 'object' || parsed.notes === null || Array.isArray(parsed.notes))
    ) {
      throw new Error('Định dạng ghi chú trong file sao lưu JSON không hợp lệ.');
    }
    return {
      events: normalizeEventsArray(parsed.events),
      notes: parsed.notes ? normalizeQuickNotesMap(parsed.notes) : {},
    };
  }
  throw new Error('Định dạng file sao lưu JSON không hợp lệ.');
}
