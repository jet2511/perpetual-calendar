import type { LunarEvent } from '../events/types';
import type { QuickNotesMap } from '../notes/types';

export type SyncStatus = 'none' | 'syncing' | 'synced' | 'error';

export interface CloudPreferences {
  theme: 'light' | 'dark';
  updatedAt: string;
}

export interface CloudUserDocument {
  events?: LunarEvent[];
  notes?: QuickNotesMap;
  preferences?: CloudPreferences;
  lastSynced?: unknown;
}
