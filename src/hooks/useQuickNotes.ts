import { useCallback, useEffect, useState } from 'react';
import { loadQuickNotes, saveQuickNotes, upsertQuickNote } from '../lib/notes/storage';
import { QuickNotesMap } from '../lib/notes/types';

export function useQuickNotes() {
  const [notesMap, setNotesMap] = useState<QuickNotesMap>(() => loadQuickNotes());

  useEffect(() => {
    saveQuickNotes(notesMap);
  }, [notesMap]);

  const saveNote = useCallback((isoDate: string, content: string) => {
    setNotesMap((prev) => upsertQuickNote(prev, isoDate, content));
  }, []);

  const importNotes = useCallback((incoming: QuickNotesMap) => {
    setNotesMap((prev) => ({ ...prev, ...incoming }));
  }, []);

  return {
    notesMap,
    saveNote,
    importNotes,
  };
}
