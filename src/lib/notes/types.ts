export interface QuickNote {
  isoDate: string;
  content: string;
  updatedAt: string;
  deletedAt?: string;
}

export type QuickNotesMap = Record<string, QuickNote>;
