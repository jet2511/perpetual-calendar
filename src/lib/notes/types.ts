export interface QuickNote {
  isoDate: string;
  content: string;
  updatedAt: string;
}

export type QuickNotesMap = Record<string, QuickNote>;
