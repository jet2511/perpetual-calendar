import { QuickNotesMap } from './types';

const NOTES_STORAGE_KEY = 'lich_van_nien_notes_v1';
const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function normalizeQuickNotesMap(parsed: unknown): QuickNotesMap {
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return {};
  }
  const result: QuickNotesMap = {};
  for (const [key, val] of Object.entries(parsed)) {
    if (UNSAFE_KEYS.has(key)) continue;
    if (
      typeof val === 'object' &&
      val !== null &&
      typeof (val as { content?: unknown }).content === 'string'
    ) {
      const note = val as {
        isoDate?: string;
        content: string;
        updatedAt?: string;
        deletedAt?: string;
      };
      result[key] = {
        isoDate: note.isoDate ?? key,
        content: note.content,
        updatedAt: note.updatedAt ?? new Date().toISOString(),
        ...(note.deletedAt ? { deletedAt: note.deletedAt } : {}),
      };
    }
  }
  return result;
}

export function parseQuickNotesMap(raw: string): QuickNotesMap {
  try {
    return normalizeQuickNotesMap(JSON.parse(raw));
  } catch {
    return {};
  }
}

export function loadQuickNotes(): QuickNotesMap {
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    return raw ? parseQuickNotesMap(raw) : {};
  } catch {
    return {};
  }
}

export function saveQuickNotes(notes: QuickNotesMap): void {
  try {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage quota or restricted environment errors
  }
}

export function upsertQuickNote(
  notes: QuickNotesMap,
  isoDate: string,
  content: string
): QuickNotesMap {
  const trimmed = content.trim();
  const now = new Date().toISOString();
  const next = { ...notes };
  if (!trimmed) {
    if (!next[isoDate]) return next;
    next[isoDate] = {
      isoDate,
      content: '',
      updatedAt: now,
      deletedAt: now,
    };
    return next;
  }
  next[isoDate] = {
    isoDate,
    content: trimmed,
    updatedAt: now,
  };
  return next;
}
