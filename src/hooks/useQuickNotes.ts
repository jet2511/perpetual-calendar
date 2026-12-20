import { useCallback, useEffect, useMemo, useState } from 'react';
import { loadQuickNotes, saveQuickNotes, upsertQuickNote } from '../lib/notes/storage';
import { QuickNotesMap } from '../lib/notes/types';
import { filterActiveNotes } from '../lib/sync/merge';

export function useQuickNotes() {
  const [rawNotesMap, setRawNotesMap] = useState<QuickNotesMap>(() => loadQuickNotes());

  useEffect(() => {
    saveQuickNotes(rawNotesMap);
  }, [rawNotesMap]);

  const notesMap = useMemo(() => filterActiveNotes(rawNotesMap), [rawNotesMap]);

  const saveNote = useCallback((isoDate: string, content: string) => {
    setRawNotesMap((prev) => upsertQuickNote(prev, isoDate, content));
  }, []);

  const importNotes = useCallback((incoming: QuickNotesMap) => {
    const now = new Date().toISOString();
    setRawNotesMap((prev) => {
      const next: QuickNotesMap = { ...prev };
      for (const [key, note] of Object.entries(incoming)) {
        next[key] = {
          ...note,
          updatedAt: note.updatedAt ?? now,
        };
      }
      return next;
    });
  }, []);

  const replaceAllNotes = useCallback((nextNotes: QuickNotesMap) => {
    setRawNotesMap(nextNotes);
  }, []);

  return {
    notesMap,
    rawNotesMap,
    saveNote,
    importNotes,
    replaceAllNotes,
  };
}
